import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';

const Attendance = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Tab state
  const [activeTab, setActiveTab] = useState('today');
  
  // Attendance state
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isClockingIn, setIsClockingIn] = useState(false);
  const [isClockingOut, setIsClockingOut] = useState(false);
  
  // History state
  const [attendanceHistory, setAttendanceHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [dateRange, setDateRange] = useState({
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days ago
    endDate: new Date().toISOString().split('T')[0] // today
  });
  const [statistics, setStatistics] = useState(null);
  
  // Form state for notes
  const [notes, setNotes] = useState('');
  const [showNotesModal, setShowNotesModal] = useState(false);
  const [actionType, setActionType] = useState(''); // 'clockin' or 'clockout'

  // Update current time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Fetch today's attendance record
  const fetchTodayAttendance = async () => {
    if (!user?.id) return;
    
    try {
      setLoading(true);
      const today = new Date().toISOString().split('T')[0];
      const response = await axios.get(`/attendance/employee/${user.id}`, {
        params: {
          startDate: today,
          endDate: today
        }
      });
      
      const attendanceData = response.data.data || response.data || [];
      const todayRecord = attendanceData.find(record => record.date === today);
      setTodayAttendance(todayRecord || null);
      setError('');
    } catch (error) {
      console.error('Failed to fetch today\'s attendance:', error);
      if (error.response?.status !== 404) {
        setError('出勤データの取得に失敗しました');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.id) {
      fetchTodayAttendance();
    }
  }, [user]);

  // Fetch attendance history
  const fetchAttendanceHistory = async () => {
    if (!user?.id) return;
    
    try {
      setHistoryLoading(true);
      const response = await axios.get(`/attendance/employee/${user.id}`, {
        params: {
          startDate: dateRange.startDate,
          endDate: dateRange.endDate
        }
      });
      
      const historyData = response.data.data || response.data || [];
      setAttendanceHistory(historyData.sort((a, b) => new Date(b.date) - new Date(a.date)));
      calculateStatistics(historyData);
      setError('');
    } catch (error) {
      console.error('Failed to fetch attendance history:', error);
      setError('出勤履歴の取得に失敗しました');
      setAttendanceHistory([]);
      setStatistics(null);
    } finally {
      setHistoryLoading(false);
    }
  };

  // Calculate statistics from attendance data
  const calculateStatistics = (data) => {
    if (!data || data.length === 0) {
      setStatistics(null);
      return;
    }

    const totalDays = data.length;
    const presentDays = data.filter(record => record.status === 'present').length;
    const absentDays = data.filter(record => record.status === 'absent').length;
    const lateDays = data.filter(record => record.status === 'late').length;
    const halfDays = data.filter(record => record.status === 'half_day').length;
    
    const totalHours = data.reduce((sum, record) => {
      return sum + (record.hoursWorked || 0);
    }, 0);
    
    const averageHours = totalDays > 0 ? (totalHours / totalDays) : 0;
    const attendanceRate = totalDays > 0 ? ((presentDays + lateDays + halfDays) / totalDays * 100) : 0;

    setStatistics({
      totalDays,
      presentDays,
      absentDays,
      lateDays,
      halfDays,
      totalHours: totalHours.toFixed(1),
      averageHours: averageHours.toFixed(1),
      attendanceRate: attendanceRate.toFixed(1)
    });
  };

  // Handle date range change
  const handleDateRangeChange = (field, value) => {
    setDateRange(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Fetch history when date range changes or tab switches to history
  useEffect(() => {
    if (activeTab === 'history' && user?.id) {
      fetchAttendanceHistory();
    }
  }, [activeTab, dateRange, user]);

  // Clear messages after 5 seconds
  useEffect(() => {
    if (success || error) {
      const timer = setTimeout(() => {
        setSuccess('');
        setError('');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [success, error]);

  // Handle clock in
  const handleClockIn = async () => {
    if (!user?.id) return;

    setIsClockingIn(true);
    try {
      const response = await axios.post('/attendance/clock-in', {
        employeeId: user.id,
        notes: notes.trim() || undefined
      });
      
      setSuccess('出勤が記録されました');
      setTodayAttendance(response.data.data || response.data);
      setNotes('');
      setShowNotesModal(false);
    } catch (error) {
      console.error('Failed to clock in:', error);
      setError(error.response?.data?.message || '出勤の記録に失敗しました');
    } finally {
      setIsClockingIn(false);
    }
  };

  // Handle clock out
  const handleClockOut = async () => {
    if (!user?.id) return;

    setIsClockingOut(true);
    try {
      const response = await axios.post('/attendance/clock-out', {
        employeeId: user.id,
        notes: notes.trim() || undefined
      });
      
      setSuccess('退勤が記録されました');
      setTodayAttendance(response.data.data || response.data);
      setNotes('');
      setShowNotesModal(false);
    } catch (error) {
      console.error('Failed to clock out:', error);
      setError(error.response?.data?.message || '退勤の記録に失敗しました');
    } finally {
      setIsClockingOut(false);
    }
  };

  // Open notes modal
  const openNotesModal = (type) => {
    setActionType(type);
    setNotes('');
    setShowNotesModal(true);
  };

  // Handle action with notes
  const handleActionWithNotes = () => {
    if (actionType === 'clockin') {
      handleClockIn();
    } else if (actionType === 'clockout') {
      handleClockOut();
    }
  };

  // Calculate hours worked
  const calculateHoursWorked = (clockIn, clockOut) => {
    if (!clockIn || !clockOut) return 0;
    
    const [inHour, inMinute] = clockIn.split(':').map(Number);
    const [outHour, outMinute] = clockOut.split(':').map(Number);
    
    const inTime = inHour * 60 + inMinute;
    const outTime = outHour * 60 + outMinute;
    
    return ((outTime - inTime) / 60).toFixed(2);
  };

  // Format time
  const formatTime = (date) => {
    return date.toLocaleTimeString('ja-JP', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  // Format date
  const formatDate = (date) => {
    return date.toLocaleDateString('ja-JP', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'long'
    });
  };

  // Get status display
  const getStatusDisplay = () => {
    if (!todayAttendance) {
      return {
        status: '未出勤',
        color: 'text-secondary',
        bgColor: 'bg-light'
      };
    }
    
    if (todayAttendance.clockIn && !todayAttendance.clockOut) {
      return {
        status: '出勤中',
        color: 'text-success',
        bgColor: 'bg-success-subtle'
      };
    }
    
    if (todayAttendance.clockIn && todayAttendance.clockOut) {
      return {
        status: '退勤済み',
        color: 'text-primary',
        bgColor: 'bg-primary-subtle'
      };
    }
    
    return {
      status: '不明',
      color: 'text-warning',
      bgColor: 'bg-warning-subtle'
    };
  };

  // Get attendance status badge
  const getStatusBadge = (status) => {
    switch (status) {
      case 'present':
        return <span className="badge bg-success">出勤</span>;
      case 'absent':
        return <span className="badge bg-danger">欠勤</span>;
      case 'late':
        return <span className="badge bg-warning">遅刻</span>;
      case 'half_day':
        return <span className="badge bg-info">半日</span>;
      default:
        return <span className="badge bg-secondary">不明</span>;
    }
  };

  // Format hours for display
  const formatHours = (hours) => {
    if (!hours || hours === 0) return '--';
    return `${parseFloat(hours).toFixed(1)}時間`;
  };

  const statusDisplay = getStatusDisplay();

  if (loading) {
    return (
      <div className="d-flex justify-content-center">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">読み込み中...</span>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>出勤管理</h1>
        <div className="text-end">
          <div className="h5 mb-0">{formatTime(currentTime)}</div>
          <small className="text-muted">{formatDate(currentTime)}</small>
        </div>
      </div>

      {/* Tab Navigation */}
      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button 
            className={`nav-link ${activeTab === 'today' ? 'active' : ''}`}
            onClick={() => setActiveTab('today')}
          >
            <i className="bi bi-calendar-day me-2"></i>
            今日の出勤
          </button>
        </li>
        <li className="nav-item">
          <button 
            className={`nav-link ${activeTab === 'history' ? 'active' : ''}`}
            onClick={() => setActiveTab('history')}
          >
            <i className="bi bi-calendar-range me-2"></i>
            出勤履歴・統計
          </button>
        </li>
      </ul>

      {/* Success/Error Messages */}
      {success && (
        <div className="alert alert-success alert-dismissible fade show" role="alert">
          {success}
          <button 
            type="button" 
            className="btn-close" 
            onClick={() => setSuccess('')}
          ></button>
        </div>
      )}

      {error && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          {error}
          <button 
            type="button" 
            className="btn-close" 
            onClick={() => setError('')}
          ></button>
        </div>
      )}

      {/* Tab Content */}
      {activeTab === 'today' && (
        <div>

      {/* Current Status Card */}
      <div className="row mb-4">
        <div className="col-12">
          <div className={`card ${statusDisplay.bgColor} border-0`}>
            <div className="card-body text-center py-4">
              <div className={`display-6 fw-bold ${statusDisplay.color} mb-2`}>
                {statusDisplay.status}
              </div>
              {user && (
                <p className="mb-0 text-muted">
                  {user.firstName} {user.lastName} さん
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Today's Attendance Info */}
      <div className="row mb-4">
        <div className="col-md-4">
          <div className="card h-100">
            <div className="card-body text-center">
              <i className="bi bi-clock display-4 text-success mb-3"></i>
              <h5 className="card-title">出勤時刻</h5>
              <p className="card-text fs-4 fw-bold">
                {todayAttendance?.clockIn || '--:--'}
              </p>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card h-100">
            <div className="card-body text-center">
              <i className="bi bi-clock-history display-4 text-danger mb-3"></i>
              <h5 className="card-title">退勤時刻</h5>
              <p className="card-text fs-4 fw-bold">
                {todayAttendance?.clockOut || '--:--'}
              </p>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card h-100">
            <div className="card-body text-center">
              <i className="bi bi-stopwatch display-4 text-primary mb-3"></i>
              <h5 className="card-title">勤務時間</h5>
              <p className="card-text fs-4 fw-bold">
                {todayAttendance?.hoursWorked 
                  ? `${todayAttendance.hoursWorked}時間`
                  : todayAttendance?.clockIn && todayAttendance?.clockOut
                    ? `${calculateHoursWorked(todayAttendance.clockIn, todayAttendance.clockOut)}時間`
                    : '--時間'
                }
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="card">
            <div className="card-body text-center py-4">
              <div className="d-flex justify-content-center gap-3">
                {/* Clock In Button */}
                <button
                  className="btn btn-success btn-lg px-5"
                  onClick={() => openNotesModal('clockin')}
                  disabled={
                    isClockingIn || 
                    isClockingOut || 
                    (todayAttendance && todayAttendance.clockIn)
                  }
                >
                  {isClockingIn ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      出勤中...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-play-circle me-2"></i>
                      出勤
                    </>
                  )}
                </button>

                {/* Clock Out Button */}
                <button
                  className="btn btn-danger btn-lg px-5"
                  onClick={() => openNotesModal('clockout')}
                  disabled={
                    isClockingIn || 
                    isClockingOut || 
                    !todayAttendance?.clockIn || 
                    todayAttendance?.clockOut
                  }
                >
                  {isClockingOut ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      退勤中...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-stop-circle me-2"></i>
                      退勤
                    </>
                  )}
                </button>
              </div>
              
              {/* Button Status Messages */}
              <div className="mt-3">
                {!todayAttendance?.clockIn && (
                  <small className="text-muted">
                    <i className="bi bi-info-circle me-1"></i>
                    出勤ボタンを押して勤務を開始してください
                  </small>
                )}
                {todayAttendance?.clockIn && !todayAttendance?.clockOut && (
                  <small className="text-success">
                    <i className="bi bi-check-circle me-1"></i>
                    出勤済み - 退勤ボタンを押して勤務を終了してください
                  </small>
                )}
                {todayAttendance?.clockOut && (
                  <small className="text-primary">
                    <i className="bi bi-check-circle-fill me-1"></i>
                    本日の勤務は完了しています
                  </small>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Notes Display */}
      {todayAttendance?.notes && (
        <div className="row">
          <div className="col-12">
            <div className="card">
              <div className="card-header">
                <h6 className="mb-0">
                  <i className="bi bi-sticky me-2"></i>
                  本日のメモ
                </h6>
              </div>
              <div className="card-body">
                <p className="mb-0">{todayAttendance.notes}</p>
              </div>
            </div>
          </div>
        </div>
      )}
      </div>
      )}

      {/* History Tab */}
      {activeTab === 'history' && (
        <div>
          {/* Date Range Filter */}
          <div className="row mb-4">
            <div className="col-12">
              <div className="card">
                <div className="card-body">
                  <div className="row align-items-end">
                    <div className="col-md-4">
                      <label htmlFor="startDate" className="form-label">開始日</label>
                      <input
                        type="date"
                        className="form-control"
                        id="startDate"
                        value={dateRange.startDate}
                        onChange={(e) => handleDateRangeChange('startDate', e.target.value)}
                      />
                    </div>
                    <div className="col-md-4">
                      <label htmlFor="endDate" className="form-label">終了日</label>
                      <input
                        type="date"
                        className="form-control"
                        id="endDate"
                        value={dateRange.endDate}
                        onChange={(e) => handleDateRangeChange('endDate', e.target.value)}
                      />
                    </div>
                    <div className="col-md-4">
                      <button
                        className="btn btn-primary"
                        onClick={fetchAttendanceHistory}
                        disabled={historyLoading}
                      >
                        {historyLoading ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2"></span>
                            検索中...
                          </>
                        ) : (
                          <>
                            <i className="bi bi-search me-2"></i>
                            検索
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Statistics Cards */}
          {statistics && (
            <div className="row mb-4">
              <div className="col-md-3">
                <div className="card text-center">
                  <div className="card-body">
                    <i className="bi bi-calendar-check display-4 text-success mb-2"></i>
                    <h5 className="card-title">出勤日数</h5>
                    <p className="card-text fs-4 fw-bold text-success">
                      {statistics.presentDays}日
                    </p>
                  </div>
                </div>
              </div>
              <div className="col-md-3">
                <div className="card text-center">
                  <div className="card-body">
                    <i className="bi bi-calendar-x display-4 text-danger mb-2"></i>
                    <h5 className="card-title">欠勤日数</h5>
                    <p className="card-text fs-4 fw-bold text-danger">
                      {statistics.absentDays}日
                    </p>
                  </div>
                </div>
              </div>
              <div className="col-md-3">
                <div className="card text-center">
                  <div className="card-body">
                    <i className="bi bi-clock display-4 text-primary mb-2"></i>
                    <h5 className="card-title">総勤務時間</h5>
                    <p className="card-text fs-4 fw-bold text-primary">
                      {statistics.totalHours}時間
                    </p>
                  </div>
                </div>
              </div>
              <div className="col-md-3">
                <div className="card text-center">
                  <div className="card-body">
                    <i className="bi bi-percent display-4 text-info mb-2"></i>
                    <h5 className="card-title">出勤率</h5>
                    <p className="card-text fs-4 fw-bold text-info">
                      {statistics.attendanceRate}%
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Attendance History Table */}
          <div className="row">
            <div className="col-12">
              <div className="card">
                <div className="card-header">
                  <h5 className="mb-0">
                    <i className="bi bi-table me-2"></i>
                    出勤履歴
                  </h5>
                </div>
                <div className="card-body">
                  {historyLoading ? (
                    <div className="text-center py-4">
                      <div className="spinner-border" role="status">
                        <span className="visually-hidden">読み込み中...</span>
                      </div>
                    </div>
                  ) : attendanceHistory.length === 0 ? (
                    <div className="text-center py-4">
                      <i className="bi bi-calendar-x display-4 text-muted"></i>
                      <p className="mt-3 text-muted">指定された期間の出勤記録がありません。</p>
                    </div>
                  ) : (
                    <div className="table-responsive">
                      <table className="table table-hover">
                        <thead>
                          <tr>
                            <th>日付</th>
                            <th>出勤時刻</th>
                            <th>退勤時刻</th>
                            <th>勤務時間</th>
                            <th>ステータス</th>
                            <th>メモ</th>
                          </tr>
                        </thead>
                        <tbody>
                          {attendanceHistory.map(record => (
                            <tr key={record.id}>
                              <td>
                                <div className="fw-bold">
                                  {new Date(record.date).toLocaleDateString('ja-JP', {
                                    year: 'numeric',
                                    month: '2-digit',
                                    day: '2-digit'
                                  })}
                                </div>
                                <small className="text-muted">
                                  {new Date(record.date).toLocaleDateString('ja-JP', {
                                    weekday: 'short'
                                  })}
                                </small>
                              </td>
                              <td>
                                <span className={record.clockIn ? 'text-success fw-bold' : 'text-muted'}>
                                  {record.clockIn || '--:--'}
                                </span>
                              </td>
                              <td>
                                <span className={record.clockOut ? 'text-danger fw-bold' : 'text-muted'}>
                                  {record.clockOut || '--:--'}
                                </span>
                              </td>
                              <td>
                                <span className="fw-bold">
                                  {formatHours(record.hoursWorked)}
                                </span>
                              </td>
                              <td>
                                {getStatusBadge(record.status)}
                              </td>
                              <td>
                                {record.notes ? (
                                  <span 
                                    className="text-truncate d-inline-block" 
                                    style={{ maxWidth: '200px' }}
                                    title={record.notes}
                                  >
                                    {record.notes}
                                  </span>
                                ) : (
                                  <span className="text-muted">--</span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Additional Statistics */}
          {statistics && (
            <div className="row mt-4">
              <div className="col-12">
                <div className="card">
                  <div className="card-header">
                    <h6 className="mb-0">
                      <i className="bi bi-graph-up me-2"></i>
                      詳細統計
                    </h6>
                  </div>
                  <div className="card-body">
                    <div className="row">
                      <div className="col-md-6">
                        <ul className="list-unstyled">
                          <li className="mb-2">
                            <strong>総日数:</strong> {statistics.totalDays}日
                          </li>
                          <li className="mb-2">
                            <strong>出勤日数:</strong> {statistics.presentDays}日
                          </li>
                          <li className="mb-2">
                            <strong>遅刻日数:</strong> {statistics.lateDays}日
                          </li>
                        </ul>
                      </div>
                      <div className="col-md-6">
                        <ul className="list-unstyled">
                          <li className="mb-2">
                            <strong>半日勤務:</strong> {statistics.halfDays}日
                          </li>
                          <li className="mb-2">
                            <strong>平均勤務時間:</strong> {statistics.averageHours}時間/日
                          </li>
                          <li className="mb-2">
                            <strong>期間:</strong> {dateRange.startDate} ～ {dateRange.endDate}
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Notes Modal */}
      <div className={`modal fade ${showNotesModal ? 'show' : ''}`} 
           style={{ display: showNotesModal ? 'block' : 'none' }}
           tabIndex="-1">
        <div className="modal-dialog">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">
                {actionType === 'clockin' ? '出勤' : '退勤'}記録
              </h5>
              <button 
                type="button" 
                className="btn-close"
                onClick={() => {
                  setShowNotesModal(false);
                  setNotes('');
                }}
              ></button>
            </div>
            <div className="modal-body">
              <div className="mb-3">
                <label htmlFor="notes" className="form-label">
                  メモ（任意）
                </label>
                <textarea
                  className="form-control"
                  id="notes"
                  rows="3"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="必要に応じてメモを入力してください..."
                  maxLength="500"
                ></textarea>
                <div className="form-text">
                  {notes.length}/500文字
                </div>
              </div>
              <div className="alert alert-info">
                <i className="bi bi-info-circle me-2"></i>
                {actionType === 'clockin' 
                  ? '出勤時刻が記録されます。' 
                  : '退勤時刻が記録され、勤務時間が計算されます。'
                }
              </div>
            </div>
            <div className="modal-footer">
              <button 
                type="button" 
                className="btn btn-secondary"
                onClick={() => {
                  setShowNotesModal(false);
                  setNotes('');
                }}
                disabled={isClockingIn || isClockingOut}
              >
                キャンセル
              </button>
              <button 
                type="button" 
                className={`btn ${actionType === 'clockin' ? 'btn-success' : 'btn-danger'}`}
                onClick={handleActionWithNotes}
                disabled={isClockingIn || isClockingOut}
              >
                {(isClockingIn || isClockingOut) ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2"></span>
                    記録中...
                  </>
                ) : (
                  actionType === 'clockin' ? '出勤記録' : '退勤記録'
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Backdrop */}
      {showNotesModal && (
        <div className="modal-backdrop fade show"></div>
      )}
    </div>
  );
};

export default Attendance;