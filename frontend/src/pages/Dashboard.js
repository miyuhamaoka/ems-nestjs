import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Admin stats
  const [adminStats, setAdminStats] = useState({
    totalEmployees: 0,
    totalDepartments: 0,
    todayAttendance: 0,
    recentActivities: []
  });
  
  // User personal stats
  const [personalStats, setPersonalStats] = useState({
    thisMonthAttendance: 0,
    thisMonthHours: 0,
    attendanceRate: 0,
    todayStatus: null,
    thisWeekHours: 0,
    averageHoursPerDay: 0
  });
  
  // Recent attendance records
  const [recentAttendance, setRecentAttendance] = useState([]);
  
  // User profile info
  const [userProfile, setUserProfile] = useState(null);

  useEffect(() => {
    if (user) {
      if (user.role === 'admin') {
        fetchAdminStats();
      } else {
        fetchUserStats();
      }
    }
  }, [user]);

  // Fetch admin statistics
  const fetchAdminStats = async () => {
    try {
      const [employeesRes, departmentsRes, attendanceRes] = await Promise.all([
        axios.get('/employees/search?limit=100'),
        axios.get('/departments'),
        axios.get('/attendance/search', {
          params: {
            startDate: new Date().toISOString().split('T')[0],
            endDate: new Date().toISOString().split('T')[0],
            limit: 50
          }
        })
      ]);

      const employeesData = employeesRes.data.data || [];
      const departmentsData = departmentsRes.data.data || departmentsRes.data || [];
      const attendanceData = attendanceRes.data.data || [];

      // Get recent activities (last 5 attendance records)
      const recentActivities = attendanceData
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);

      setAdminStats({
        totalEmployees: employeesData.length,
        totalDepartments: departmentsData.length,
        todayAttendance: attendanceData.length,
        recentActivities
      });
    } catch (error) {
      console.error('Failed to fetch admin stats:', error);
      setError('統計データの取得に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  // Fetch user personal statistics
  const fetchUserStats = async () => {
    if (!user?.id) return;
    
    try {
      // Get current month and week date ranges
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
      const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];
      const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay())).toISOString().split('T')[0];
      const today = new Date().toISOString().split('T')[0];

      // Fetch user's attendance data
      const [monthlyAttendanceRes, weeklyAttendanceRes, recentAttendanceRes, todayAttendanceRes, profileRes] = await Promise.all([
        // Monthly attendance
        axios.get('/attendance/search', {
          params: {
            employeeId: user.id,
            startDate: startOfMonth,
            endDate: endOfMonth,
            limit: 50
          }
        }),
        // Weekly attendance
        axios.get('/attendance/search', {
          params: {
            employeeId: user.id,
            startDate: startOfWeek,
            endDate: today,
            limit: 10
          }
        }),
        // Recent 7 days attendance
        axios.get('/attendance/search', {
          params: {
            employeeId: user.id,
            startDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            endDate: today,
            limit: 10
          }
        }),
        // Today's attendance
        axios.get('/attendance/search', {
          params: {
            employeeId: user.id,
            startDate: today,
            endDate: today,
            limit: 1
          }
        }),
        // User profile
        axios.get(`/employees/${user.id}`)
      ]);

      // Process attendance data
      const monthlyData = monthlyAttendanceRes.data.data || [];
      const weeklyData = weeklyAttendanceRes.data.data || [];
      const recentData = recentAttendanceRes.data.data || [];
      const todayData = todayAttendanceRes.data.data || [];
      const profileData = profileRes.data.data || profileRes.data;

      // Calculate statistics
      const presentDays = monthlyData.filter(record => 
        record.status === 'PRESENT' || record.status === 'LATE'
      ).length;
      const totalWorkingDays = monthlyData.length;
      const monthlyHours = monthlyData.reduce((sum, record) => sum + (record.hoursWorked || 0), 0);
      const weeklyHours = weeklyData.reduce((sum, record) => sum + (record.hoursWorked || 0), 0);
      const attendanceRate = totalWorkingDays > 0 ? (presentDays / totalWorkingDays * 100) : 0;
      const averageHoursPerDay = presentDays > 0 ? (monthlyHours / presentDays) : 0;
      const todayRecord = todayData.length > 0 ? todayData[0] : null;

      setPersonalStats({
        thisMonthAttendance: presentDays,
        thisMonthHours: monthlyHours.toFixed(1),
        thisWeekHours: weeklyHours.toFixed(1),
        attendanceRate: attendanceRate.toFixed(1),
        averageHoursPerDay: averageHoursPerDay.toFixed(1),
        todayStatus: todayRecord
      });

      setRecentAttendance(recentData.sort((a, b) => new Date(b.date) - new Date(a.date)));
      setUserProfile(profileData);

    } catch (error) {
      console.error('Failed to fetch user stats:', error);
      setError('個人統計データの取得に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">読み込み中...</span>
          </div>
          <p className="mt-2 text-muted">データを読み込んでいます...</p>
        </div>
      </div>
    );
  }

  // Admin Dashboard
  if (user?.role === 'admin') {
    return (
      <div className="container-fluid py-4">
        <div className="row mb-4">
          <div className="col">
            <h1 className="h3">管理者ダッシュボード</h1>
            <p className="text-muted">
              ようこそ、{user?.firstName} {user?.lastName}さん
            </p>
          </div>
        </div>

        {error && (
          <div className="alert alert-danger" role="alert">
            <i className="bi bi-exclamation-triangle me-2"></i>
            {error}
          </div>
        )}

        {/* Admin Statistics Cards */}
        <div className="row mb-4">
          <div className="col-md-4 mb-3">
            <div className="card text-white bg-primary">
              <div className="card-body">
                <div className="d-flex justify-content-between">
                  <div>
                    <h6 className="card-title">総従業員数</h6>
                    <h2 className="mb-0">{adminStats.totalEmployees}</h2>
                  </div>
                  <div className="align-self-center">
                    <i className="bi bi-people fs-1"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-md-4 mb-3">
            <div className="card text-white bg-success">
              <div className="card-body">
                <div className="d-flex justify-content-between">
                  <div>
                    <h6 className="card-title">部署数</h6>
                    <h2 className="mb-0">{adminStats.totalDepartments}</h2>
                  </div>
                  <div className="align-self-center">
                    <i className="bi bi-diagram-3 fs-1"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-md-4 mb-3">
            <div className="card text-white bg-info">
              <div className="card-body">
                <div className="d-flex justify-content-between">
                  <div>
                    <h6 className="card-title">本日の出勤</h6>
                    <h2 className="mb-0">{adminStats.todayAttendance}</h2>
                  </div>
                  <div className="align-self-center">
                    <i className="bi bi-clock fs-1"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-md-6 mb-4">
            <div className="card">
              <div className="card-header">
                <h5 className="mb-0">
                  <i className="bi bi-lightning me-2"></i>クイックアクション
                </h5>
              </div>
              <div className="card-body">
                <div className="d-grid gap-2">
                  <a href="/employees" className="btn btn-outline-primary">
                    <i className="bi bi-people me-2"></i>従業員を管理
                  </a>
                  <a href="/departments" className="btn btn-outline-success">
                    <i className="bi bi-diagram-3 me-2"></i>部署を管理
                  </a>
                  <a href="/attendance" className="btn btn-outline-info">
                    <i className="bi bi-clock me-2"></i>出勤を記録
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="col-md-6 mb-4">
            <div className="card">
              <div className="card-header">
                <h5 className="mb-0">
                  <i className="bi bi-activity me-2"></i>最近の活動
                </h5>
              </div>
              <div className="card-body">
                {adminStats.recentActivities.length > 0 ? (
                  <div className="list-group list-group-flush">
                    {adminStats.recentActivities.map((activity, index) => (
                      <div key={index} className="list-group-item px-0 py-2">
                        <div className="d-flex justify-content-between align-items-center">
                          <div>
                            <small className="text-muted">
                              {activity.employee?.firstName} {activity.employee?.lastName}
                            </small>
                            <div className="small">
                              {activity.clockIn ? '出勤' : '退勤'} - {activity.date}
                            </div>
                          </div>
                          <small className="text-muted">
                            {new Date(activity.createdAt).toLocaleTimeString('ja-JP')}
                          </small>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted mb-0">最近の活動はありません</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // User Dashboard
  return (
    <div className="container-fluid py-4">
      <div className="row mb-4">
        <div className="col">
          <h1 className="h3">マイダッシュボード</h1>
          <p className="text-muted">
            ようこそ、{user?.firstName} {user?.lastName}さん
          </p>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          <i className="bi bi-exclamation-triangle me-2"></i>
          {error}
        </div>
      )}

      {/* Today's Status Card */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="card border-primary">
            <div className="card-header bg-primary text-white">
              <h5 className="mb-0">
                <i className="bi bi-calendar-day me-2"></i>今日の状況
              </h5>
            </div>
            <div className="card-body">
              {personalStats.todayStatus ? (
                <div className="row">
                  <div className="col-md-3">
                    <div className="text-center">
                      <i className="bi bi-clock-history fs-1 text-success"></i>
                      <h6 className="mt-2">出勤時刻</h6>
                      <p className="mb-0">{personalStats.todayStatus.clockIn || '未記録'}</p>
                    </div>
                  </div>
                  <div className="col-md-3">
                    <div className="text-center">
                      <i className="bi bi-clock fs-1 text-warning"></i>
                      <h6 className="mt-2">退勤時刻</h6>
                      <p className="mb-0">{personalStats.todayStatus.clockOut || '未記録'}</p>
                    </div>
                  </div>
                  <div className="col-md-3">
                    <div className="text-center">
                      <i className="bi bi-hourglass-split fs-1 text-info"></i>
                      <h6 className="mt-2">勤務時間</h6>
                      <p className="mb-0">{personalStats.todayStatus.hoursWorked || 0}時間</p>
                    </div>
                  </div>
                  <div className="col-md-3">
                    <div className="text-center">
                      <i className="bi bi-check-circle fs-1 text-primary"></i>
                      <h6 className="mt-2">ステータス</h6>
                      <span className={`badge ${
                        personalStats.todayStatus.status === 'PRESENT' ? 'bg-success' :
                        personalStats.todayStatus.status === 'LATE' ? 'bg-warning' :
                        personalStats.todayStatus.status === 'ABSENT' ? 'bg-danger' : 'bg-secondary'
                      }`}>
                        {personalStats.todayStatus.status === 'PRESENT' ? '出勤' :
                         personalStats.todayStatus.status === 'LATE' ? '遅刻' :
                         personalStats.todayStatus.status === 'ABSENT' ? '欠勤' : '未記録'}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-4">
                  <i className="bi bi-calendar-x fs-1 text-muted"></i>
                  <h6 className="mt-2 text-muted">今日の出勤記録がありません</h6>
                  <a href="/attendance" className="btn btn-primary mt-2">
                    <i className="bi bi-clock me-1"></i>出勤を記録する
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Personal Statistics */}
      <div className="row mb-4">
        <div className="col-md-3 mb-3">
          <div className="card text-white bg-success">
            <div className="card-body text-center">
              <i className="bi bi-calendar-check fs-1"></i>
              <h6 className="mt-2">今月の出勤日数</h6>
              <h3 className="mb-0">{personalStats.thisMonthAttendance}日</h3>
            </div>
          </div>
        </div>

        <div className="col-md-3 mb-3">
          <div className="card text-white bg-info">
            <div className="card-body text-center">
              <i className="bi bi-clock-history fs-1"></i>
              <h6 className="mt-2">今月の勤務時間</h6>
              <h3 className="mb-0">{personalStats.thisMonthHours}時間</h3>
            </div>
          </div>
        </div>

        <div className="col-md-3 mb-3">
          <div className="card text-white bg-warning">
            <div className="card-body text-center">
              <i className="bi bi-graph-up fs-1"></i>
              <h6 className="mt-2">出勤率</h6>
              <h3 className="mb-0">{personalStats.attendanceRate}%</h3>
            </div>
          </div>
        </div>

        <div className="col-md-3 mb-3">
          <div className="card text-white bg-secondary">
            <div className="card-body text-center">
              <i className="bi bi-hourglass-split fs-1"></i>
              <h6 className="mt-2">平均勤務時間</h6>
              <h3 className="mb-0">{personalStats.averageHoursPerDay}時間/日</h3>
            </div>
          </div>
        </div>
      </div>

      <div className="row">
        {/* Profile Information */}
        <div className="col-md-6 mb-4">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">
                <i className="bi bi-person-circle me-2"></i>プロフィール情報
              </h5>
            </div>
            <div className="card-body">
              {userProfile ? (
                <div>
                  <div className="row mb-3">
                    <div className="col-sm-4">
                      <strong>氏名:</strong>
                    </div>
                    <div className="col-sm-8">
                      {userProfile.firstName} {userProfile.lastName}
                    </div>
                  </div>
                  <div className="row mb-3">
                    <div className="col-sm-4">
                      <strong>メール:</strong>
                    </div>
                    <div className="col-sm-8">
                      {userProfile.email}
                    </div>
                  </div>
                  <div className="row mb-3">
                    <div className="col-sm-4">
                      <strong>職位:</strong>
                    </div>
                    <div className="col-sm-8">
                      {userProfile.position}
                    </div>
                  </div>
                  <div className="row mb-3">
                    <div className="col-sm-4">
                      <strong>部署:</strong>
                    </div>
                    <div className="col-sm-8">
                      {userProfile.department?.name || '未配属'}
                    </div>
                  </div>
                  <div className="row mb-3">
                    <div className="col-sm-4">
                      <strong>入社日:</strong>
                    </div>
                    <div className="col-sm-8">
                      {new Date(userProfile.hireDate).toLocaleDateString('ja-JP')}
                    </div>
                  </div>
                  <div className="row">
                    <div className="col-sm-4">
                      <strong>勤続年数:</strong>
                    </div>
                    <div className="col-sm-8">
                      {Math.floor((new Date() - new Date(userProfile.hireDate)) / (365.25 * 24 * 60 * 60 * 1000))}年
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-muted">プロフィール情報を読み込んでいます...</p>
              )}
            </div>
          </div>
        </div>

        {/* Recent Attendance */}
        <div className="col-md-6 mb-4">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">
                <i className="bi bi-clock-history me-2"></i>最近の出勤記録
              </h5>
            </div>
            <div className="card-body">
              {recentAttendance.length > 0 ? (
                <div className="table-responsive">
                  <table className="table table-sm">
                    <thead>
                      <tr>
                        <th>日付</th>
                        <th>出勤</th>
                        <th>退勤</th>
                        <th>時間</th>
                        <th>状態</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentAttendance.slice(0, 7).map((record, index) => (
                        <tr key={index}>
                          <td>{new Date(record.date).toLocaleDateString('ja-JP')}</td>
                          <td>{record.clockIn || '-'}</td>
                          <td>{record.clockOut || '-'}</td>
                          <td>{record.hoursWorked || 0}h</td>
                          <td>
                            <span className={`badge badge-sm ${
                              record.status === 'PRESENT' ? 'bg-success' :
                              record.status === 'LATE' ? 'bg-warning' :
                              record.status === 'ABSENT' ? 'bg-danger' : 'bg-secondary'
                            }`}>
                              {record.status === 'PRESENT' ? '出勤' :
                               record.status === 'LATE' ? '遅刻' :
                               record.status === 'ABSENT' ? '欠勤' : '未記録'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-muted mb-0">出勤記録がありません</p>
              )}
              <div className="mt-3">
                <a href="/attendance" className="btn btn-outline-primary btn-sm">
                  <i className="bi bi-clock me-1"></i>出勤管理へ
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions for Users */}
      <div className="row">
        <div className="col-12">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">
                <i className="bi bi-lightning me-2"></i>クイックアクション
              </h5>
            </div>
            <div className="card-body">
              <div className="row">
                <div className="col-md-4 mb-2">
                  <a href="/attendance" className="btn btn-outline-primary w-100">
                    <i className="bi bi-clock me-2"></i>出勤・退勤記録
                  </a>
                </div>
                <div className="col-md-4 mb-2">
                  <a href="/attendance" className="btn btn-outline-info w-100">
                    <i className="bi bi-calendar-week me-2"></i>出勤履歴確認
                  </a>
                </div>
                <div className="col-md-4 mb-2">
                  <button className="btn btn-outline-secondary w-100" disabled>
                    <i className="bi bi-person-gear me-2"></i>プロフィール編集
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;