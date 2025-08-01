import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const DepartmentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [department, setDepartment] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [allEmployees, setAllEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Modal states
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [targetDepartmentId, setTargetDepartmentId] = useState('');
  const [availableDepartments, setAvailableDepartments] = useState([]);
  
  const [submitting, setSubmitting] = useState(false);

  // Fetch department details
  const fetchDepartmentDetail = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/departments/${id}`);
      const departmentData = response.data.data || response.data;
      setDepartment(departmentData);
      setEmployees(departmentData.employees || []);
      setError('');
    } catch (error) {
      console.error('Failed to fetch department details:', error);
      setError('部署詳細の取得に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  // Fetch all employees (for assignment)
  const fetchAllEmployees = async () => {
    try {
      const response = await axios.get('/employees');
      const employeesData = response.data.data || response.data || [];
      // Filter out employees already in this department
      const unassignedEmployees = employeesData.filter(emp => 
        emp.departmentId !== parseInt(id) && emp.isActive
      );
      setAllEmployees(unassignedEmployees);
    } catch (error) {
      console.error('Failed to fetch employees:', error);
    }
  };

  // Fetch available departments (for transfer)
  const fetchAvailableDepartments = async () => {
    try {
      const response = await axios.get('/departments');
      const departmentsData = response.data.data || response.data || [];
      // Filter out current department
      const otherDepartments = departmentsData.filter(dept => 
        dept.id !== parseInt(id) && dept.isActive
      );
      setAvailableDepartments(otherDepartments);
    } catch (error) {
      console.error('Failed to fetch departments:', error);
    }
  };

  useEffect(() => {
    if (id) {
      fetchDepartmentDetail();
      fetchAllEmployees();
      fetchAvailableDepartments();
    }
  }, [id]);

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

  // Handle employee assignment to department
  const handleAssignEmployee = async (employeeId) => {
    setSubmitting(true);
    try {
      await axios.patch(`/employees/${employeeId}`, {
        departmentId: parseInt(id)
      });
      setSuccess('従業員が正常に部署に割り当てられました');
      setShowAssignModal(false);
      fetchDepartmentDetail();
      fetchAllEmployees();
    } catch (error) {
      console.error('Failed to assign employee:', error);
      setError(error.response?.data?.message || '従業員の割り当てに失敗しました');
    } finally {
      setSubmitting(false);
    }
  };

  // Handle employee transfer to another department
  const handleTransferEmployee = async () => {
    if (!targetDepartmentId) {
      setError('転送先の部署を選択してください');
      return;
    }

    setSubmitting(true);
    try {
      await axios.patch(`/employees/${selectedEmployee.id}`, {
        departmentId: parseInt(targetDepartmentId)
      });
      setSuccess('従業員が正常に他の部署に転送されました');
      setShowTransferModal(false);
      setSelectedEmployee(null);
      setTargetDepartmentId('');
      fetchDepartmentDetail();
      fetchAllEmployees();
    } catch (error) {
      console.error('Failed to transfer employee:', error);
      setError(error.response?.data?.message || '従業員の転送に失敗しました');
    } finally {
      setSubmitting(false);
    }
  };

  // Open transfer modal
  const openTransferModal = (employee) => {
    setSelectedEmployee(employee);
    setShowTransferModal(true);
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">読み込み中...</span>
        </div>
      </div>
    );
  }

  if (!department) {
    return (
      <div>
        <div className="alert alert-danger">
          部署が見つかりません。
        </div>
        <button className="btn btn-secondary" onClick={() => navigate('/departments')}>
          部署一覧に戻る
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb">
              <li className="breadcrumb-item">
                <button 
                  className="btn btn-link p-0 text-decoration-none"
                  onClick={() => navigate('/departments')}
                >
                  部署管理
                </button>
              </li>
              <li className="breadcrumb-item active">{department.name}</li>
            </ol>
          </nav>
          <h1>{department.name}</h1>
          {department.description && (
            <p className="text-muted">{department.description}</p>
          )}
        </div>
        <button 
          className="btn btn-primary"
          onClick={() => setShowAssignModal(true)}
        >
          <i className="bi bi-person-plus me-2"></i>
          従業員を割り当て
        </button>
      </div>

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

      {/* Department Statistics */}
      <div className="row mb-4">
        <div className="col-md-3">
          <div className="card text-center">
            <div className="card-body">
              <h5 className="card-title text-primary">{employees.length}</h5>
              <p className="card-text">所属従業員数</p>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card text-center">
            <div className="card-body">
              <h5 className="card-title text-success">
                {department.isActive ? 'アクティブ' : '非アクティブ'}
              </h5>
              <p className="card-text">部署ステータス</p>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card text-center">
            <div className="card-body">
              <h5 className="card-title text-info">
                {new Date(department.createdAt).toLocaleDateString('ja-JP')}
              </h5>
              <p className="card-text">設立日</p>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card text-center">
            <div className="card-body">
              <h5 className="card-title text-warning">
                {new Date(department.updatedAt).toLocaleDateString('ja-JP')}
              </h5>
              <p className="card-text">最終更新</p>
            </div>
          </div>
        </div>
      </div>

      {/* Employees List */}
      <div className="card">
        <div className="card-header">
          <h5 className="mb-0">所属従業員一覧</h5>
        </div>
        <div className="card-body">
          {employees.length === 0 ? (
            <div className="text-center py-4">
              <i className="bi bi-people display-4 text-muted"></i>
              <p className="mt-3 text-muted">この部署には従業員が割り当てられていません。</p>
              <button 
                className="btn btn-primary"
                onClick={() => setShowAssignModal(true)}
              >
                従業員を割り当て
              </button>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover">
                <thead>
                  <tr>
                    <th>名前</th>
                    <th>メールアドレス</th>
                    <th>職位</th>
                    <th>入社日</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map(employee => (
                    <tr key={employee.id}>
                      <td>
                        <div className="d-flex align-items-center">
                          <div className="avatar-circle me-3">
                            {employee.firstName.charAt(0)}{employee.lastName.charAt(0)}
                          </div>
                          <div>
                            <div className="fw-bold">
                              {employee.firstName} {employee.lastName}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>{employee.email}</td>
                      <td>{employee.position}</td>
                      <td>
                        {new Date(employee.hireDate).toLocaleDateString('ja-JP')}
                      </td>
                      <td>
                        <div className="dropdown">
                          <button 
                            className="btn btn-sm btn-outline-secondary dropdown-toggle"
                            type="button"
                            data-bs-toggle="dropdown"
                          >
                            操作
                          </button>
                          <ul className="dropdown-menu">
                            <li>
                              <button 
                                className="dropdown-item"
                                onClick={() => navigate(`/employees/${employee.id}`)}
                              >
                                <i className="bi bi-eye me-2"></i>詳細表示
                              </button>
                            </li>
                            <li>
                              <button 
                                className="dropdown-item"
                                onClick={() => openTransferModal(employee)}
                              >
                                <i className="bi bi-arrow-right-circle me-2"></i>他部署に転送
                              </button>
                            </li>
                          </ul>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Assign Employee Modal */}
      <div className={`modal fade ${showAssignModal ? 'show' : ''}`} 
           style={{ display: showAssignModal ? 'block' : 'none' }}
           tabIndex="-1">
        <div className="modal-dialog modal-lg">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">従業員を部署に割り当て</h5>
              <button 
                type="button" 
                className="btn-close"
                onClick={() => setShowAssignModal(false)}
              ></button>
            </div>
            <div className="modal-body">
              {allEmployees.length === 0 ? (
                <div className="text-center py-4">
                  <p className="text-muted">割り当て可能な従業員がいません。</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover">
                    <thead>
                      <tr>
                        <th>名前</th>
                        <th>メールアドレス</th>
                        <th>職位</th>
                        <th>現在の部署</th>
                        <th>操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      {allEmployees.map(employee => (
                        <tr key={employee.id}>
                          <td>
                            <div className="d-flex align-items-center">
                              <div className="avatar-circle me-3">
                                {employee.firstName.charAt(0)}{employee.lastName.charAt(0)}
                              </div>
                              <div>
                                <div className="fw-bold">
                                  {employee.firstName} {employee.lastName}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td>{employee.email}</td>
                          <td>{employee.position}</td>
                          <td>
                            {employee.department ? employee.department.name : '未割り当て'}
                          </td>
                          <td>
                            <button 
                              className="btn btn-sm btn-primary"
                              onClick={() => handleAssignEmployee(employee.id)}
                              disabled={submitting}
                            >
                              {submitting ? (
                                <span className="spinner-border spinner-border-sm"></span>
                              ) : (
                                '割り当て'
                              )}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button 
                type="button" 
                className="btn btn-secondary"
                onClick={() => setShowAssignModal(false)}
              >
                閉じる
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Transfer Employee Modal */}
      <div className={`modal fade ${showTransferModal ? 'show' : ''}`} 
           style={{ display: showTransferModal ? 'block' : 'none' }}
           tabIndex="-1">
        <div className="modal-dialog">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">従業員の部署転送</h5>
              <button 
                type="button" 
                className="btn-close"
                onClick={() => {
                  setShowTransferModal(false);
                  setSelectedEmployee(null);
                  setTargetDepartmentId('');
                }}
              ></button>
            </div>
            <div className="modal-body">
              {selectedEmployee && (
                <>
                  <p>
                    <strong>{selectedEmployee.firstName} {selectedEmployee.lastName}</strong>
                    を他の部署に転送します。
                  </p>
                  <div className="mb-3">
                    <label htmlFor="targetDepartment" className="form-label">
                      転送先部署を選択してください *
                    </label>
                    <select
                      className="form-select"
                      id="targetDepartment"
                      value={targetDepartmentId}
                      onChange={(e) => setTargetDepartmentId(e.target.value)}
                      required
                    >
                      <option value="">部署を選択...</option>
                      {availableDepartments.map(dept => (
                        <option key={dept.id} value={dept.id}>
                          {dept.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="alert alert-warning">
                    <i className="bi bi-exclamation-triangle me-2"></i>
                    この操作により、従業員は現在の部署から転送先部署に移動します。
                  </div>
                </>
              )}
            </div>
            <div className="modal-footer">
              <button 
                type="button" 
                className="btn btn-secondary"
                onClick={() => {
                  setShowTransferModal(false);
                  setSelectedEmployee(null);
                  setTargetDepartmentId('');
                }}
                disabled={submitting}
              >
                キャンセル
              </button>
              <button 
                type="button" 
                className="btn btn-primary"
                onClick={handleTransferEmployee}
                disabled={submitting || !targetDepartmentId}
              >
                {submitting ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2"></span>
                    転送中...
                  </>
                ) : (
                  '転送'
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Backdrop */}
      {(showAssignModal || showTransferModal) && (
        <div className="modal-backdrop fade show"></div>
      )}

      {/* Custom Styles */}
      <style jsx>{`
        .avatar-circle {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background-color: #007bff;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          font-size: 14px;
        }
      `}</style>
    </div>
  );
};

export default DepartmentDetail;