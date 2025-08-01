import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import EmployeeForm from '../components/EmployeeForm';
import EmployeeDetail from '../components/EmployeeDetail';

const Employees = () => {
  // State management
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Search and filter state
  const [searchParams, setSearchParams] = useState({
    search: '',
    departmentId: '',
    position: '',
    isActive: true,
    page: 1,
    limit: 10,
    sortBy: 'firstName',
    sortOrder: 'ASC'
  });
  
  // Pagination state
  const [pagination, setPagination] = useState({
    currentPage: 1,
    itemsPerPage: 10,
    totalItems: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false
  });

  // Modal and form state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Fetch employees with search parameters
  const fetchEmployees = useCallback(async (params = searchParams) => {
    try {
      setSearchLoading(true);
      setError('');
      
      // Build query parameters
      const queryParams = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        if (value !== '' && value !== null && value !== undefined) {
          queryParams.append(key, value);
        }
      });

      const response = await axios.get(`/employees/search?${queryParams.toString()}`);
      
      if (response.data && response.data.data) {
        setEmployees(response.data.data);
        setPagination(response.data.meta);
      } else {
        setEmployees([]);
        setPagination({
          currentPage: 1,
          itemsPerPage: 10,
          totalItems: 0,
          totalPages: 0,
          hasNextPage: false,
          hasPreviousPage: false
        });
      }
    } catch (error) {
      setError('従業員データの取得に失敗しました');
      console.error('Failed to fetch employees:', error);
      setEmployees([]);
    } finally {
      setSearchLoading(false);
      setLoading(false);
    }
  }, [searchParams]);

  // Fetch departments
  const fetchDepartments = async () => {
    try {
      const response = await axios.get('/departments');
      setDepartments(response.data.data || response.data || []);
    } catch (error) {
      console.error('Failed to fetch departments:', error);
    }
  };

  // Initial data fetch
  useEffect(() => {
    fetchEmployees();
    fetchDepartments();
  }, []);

  // Handle search form submission
  const handleSearch = (e) => {
    e.preventDefault();
    const newParams = { ...searchParams, page: 1 };
    setSearchParams(newParams);
    fetchEmployees(newParams);
  };

  // Handle search input changes
  const handleSearchInputChange = (e) => {
    const { name, value } = e.target;
    setSearchParams(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle pagination
  const handlePageChange = (newPage) => {
    const newParams = { ...searchParams, page: newPage };
    setSearchParams(newParams);
    fetchEmployees(newParams);
  };

  // Handle page size change
  const handlePageSizeChange = (e) => {
    const newLimit = parseInt(e.target.value);
    const newParams = { ...searchParams, limit: newLimit, page: 1 };
    setSearchParams(newParams);
    fetchEmployees(newParams);
  };

  // Handle sorting
  const handleSort = (field) => {
    const isCurrentField = searchParams.sortBy === field;
    const newOrder = isCurrentField && searchParams.sortOrder === 'ASC' ? 'DESC' : 'ASC';
    const newParams = { ...searchParams, sortBy: field, sortOrder: newOrder, page: 1 };
    setSearchParams(newParams);
    fetchEmployees(newParams);
  };

  // Handle add employee
  const handleAddEmployee = async (formData) => {
    setSubmitting(true);
    setError('');

    try {
      await axios.post('/employees', formData);
      
      setSuccess('従業員が正常に追加されました');
      setShowAddModal(false);
      fetchEmployees();
      
    } catch (error) {
      setError(error.response?.data?.message || '従業員の追加に失敗しました');
    } finally {
      setSubmitting(false);
    }
  };

  // Handle edit employee
  const handleEditEmployee = async (formData) => {
    setSubmitting(true);
    setError('');

    try {
      await axios.put(`/employees/${selectedEmployee.id}`, formData);
      
      setSuccess('従業員情報が正常に更新されました');
      setShowEditModal(false);
      setSelectedEmployee(null);
      fetchEmployees();
      
    } catch (error) {
      setError(error.response?.data?.message || '従業員の更新に失敗しました');
    } finally {
      setSubmitting(false);
    }
  };

  // Handle delete employee
  const handleDeleteEmployee = async () => {
    setSubmitting(true);
    setError('');

    try {
      await axios.delete(`/employees/${selectedEmployee.id}`);
      
      setSuccess('従業員が正常に削除されました');
      setShowDeleteModal(false);
      setSelectedEmployee(null);
      fetchEmployees();
      
    } catch (error) {
      setError(error.response?.data?.message || '従業員の削除に失敗しました');
    } finally {
      setSubmitting(false);
    }
  };

  // Open detail modal
  const openDetailModal = (employee) => {
    setSelectedEmployee(employee);
    setShowDetailModal(true);
  };

  // Open edit modal
  const openEditModal = (employee) => {
    setSelectedEmployee(employee);
    setShowEditModal(true);
    setShowDetailModal(false);
  };

  // Open delete modal
  const openDeleteModal = (employee) => {
    setSelectedEmployee(employee);
    setShowDeleteModal(true);
  };

  // Close modals
  const closeModals = () => {
    setShowAddModal(false);
    setShowEditModal(false);
    setShowDeleteModal(false);
    setShowDetailModal(false);
    setSelectedEmployee(null);
    setError('');
  };

  // Clear alerts
  const clearAlerts = () => {
    setError('');
    setSuccess('');
  };

  // Generate pagination items
  const generatePaginationItems = () => {
    const items = [];
    const maxVisiblePages = 5;
    const startPage = Math.max(1, pagination.currentPage - Math.floor(maxVisiblePages / 2));
    const endPage = Math.min(pagination.totalPages, startPage + maxVisiblePages - 1);

    for (let i = startPage; i <= endPage; i++) {
      items.push(
        <li key={i} className={`page-item ${i === pagination.currentPage ? 'active' : ''}`}>
          <button 
            className="page-link" 
            onClick={() => handlePageChange(i)}
            disabled={searchLoading}
          >
            {i}
          </button>
        </li>
      );
    }
    return items;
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

  return (
    <div className="container-fluid py-4">
      {/* Page Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4">
        <div>
          <h1 className="h3 mb-2 mb-md-0">従業員管理</h1>
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb mb-0">
              <li className="breadcrumb-item"><a href="/dashboard">Dashboard</a></li>
              <li className="breadcrumb-item active" aria-current="page">従業員管理</li>
            </ol>
          </nav>
        </div>
        <button 
          className="btn btn-success"
          onClick={() => setShowAddModal(true)}
        >
          <i className="bi bi-plus-circle me-1"></i>新規従業員追加
        </button>
      </div>

      {/* Success Alert */}
      {success && (
        <div className="alert alert-success alert-dismissible fade show" role="alert">
          <i className="bi bi-check-circle me-2"></i>
          {success}
          <button type="button" className="btn-close" onClick={clearAlerts}></button>
        </div>
      )}

      {/* Error Alert */}
      {error && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          <i className="bi bi-exclamation-triangle me-2"></i>
          {error}
          <button type="button" className="btn-close" onClick={clearAlerts}></button>
        </div>
      )}

      {/* Search and Filter */}
      <div className="card mb-4">
        <div className="card-body">
          <form onSubmit={handleSearch}>
            <div className="row g-3">
              <div className="col-md-4">
                <label htmlFor="search" className="form-label">名前・メール検索</label>
                <input 
                  type="text"
                  className="form-control"
                  id="search"
                  name="search"
                  value={searchParams.search}
                  onChange={handleSearchInputChange}
                  placeholder="田中太郎 または taro@example.com"
                  maxLength="100"
                />
              </div>
              <div className="col-md-3">
                <label htmlFor="departmentId" className="form-label">部署</label>
                <select 
                  className="form-select"
                  id="departmentId"
                  name="departmentId"
                  value={searchParams.departmentId}
                  onChange={handleSearchInputChange}
                >
                  <option value="">すべて</option>
                  {departments.map(dept => (
                    <option key={dept.id} value={dept.id}>{dept.name}</option>
                  ))}
                </select>
              </div>
              <div className="col-md-3">
                <label htmlFor="position" className="form-label">職位</label>
                <input 
                  type="text"
                  className="form-control"
                  id="position"
                  name="position"
                  value={searchParams.position}
                  onChange={handleSearchInputChange}
                  placeholder="エンジニア"
                  maxLength="100"
                />
              </div>
              <div className="col-md-2">
                <label className="form-label">&nbsp;</label>
                <button 
                  type="submit" 
                  className="btn btn-primary d-block w-100"
                  disabled={searchLoading}
                >
                  {searchLoading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-1" role="status"></span>
                      検索中...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-search me-1"></i>検索
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Employee List */}
      <div className="card">
        <div className="card-header d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3">
          <div className="d-flex align-items-center">
            <h5 className="mb-0 me-3">従業員一覧</h5>
            <span className="badge bg-secondary">全 {pagination.totalItems} 件</span>
          </div>
          <div className="d-flex align-items-center gap-2">
            <label htmlFor="pageSize" className="form-label mb-0">表示件数:</label>
            <select 
              className="form-select form-select-sm"
              id="pageSize"
              value={searchParams.limit}
              onChange={handlePageSizeChange}
              style={{ width: 'auto' }}
            >
              <option value="10">10件</option>
              <option value="25">25件</option>
              <option value="50">50件</option>
              <option value="100">100件</option>
            </select>
          </div>
        </div>
        <div className="card-body">
          {searchLoading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">読み込み中...</span>
              </div>
              <p className="mt-2 text-muted">データを読み込んでいます...</p>
            </div>
          ) : employees.length === 0 ? (
            <div className="text-center py-5">
              <i className="bi bi-people display-1 text-muted"></i>
              <h5 className="mt-3 text-muted">従業員が見つかりません</h5>
              <p className="text-muted">検索条件を変更するか、新しい従業員を追加してください。</p>
            </div>
          ) : (
            <>
              <div className="table-responsive">
                <table className="table table-hover">
                  <thead className="table-light">
                    <tr>
                      <th scope="col">
                        <button 
                          className="btn btn-link p-0 text-decoration-none text-dark fw-bold"
                          onClick={() => handleSort('id')}
                        >
                          ID 
                          {searchParams.sortBy === 'id' && (
                            <i className={`bi bi-arrow-${searchParams.sortOrder === 'ASC' ? 'up' : 'down'} ms-1`}></i>
                          )}
                        </button>
                      </th>
                      <th scope="col">
                        <button 
                          className="btn btn-link p-0 text-decoration-none text-dark fw-bold"
                          onClick={() => handleSort('firstName')}
                        >
                          名前 
                          {searchParams.sortBy === 'firstName' && (
                            <i className={`bi bi-arrow-${searchParams.sortOrder === 'ASC' ? 'up' : 'down'} ms-1`}></i>
                          )}
                        </button>
                      </th>
                      <th scope="col">メール</th>
                      <th scope="col">部署</th>
                      <th scope="col">職位</th>
                      <th scope="col">
                        <button 
                          className="btn btn-link p-0 text-decoration-none text-dark fw-bold"
                          onClick={() => handleSort('hireDate')}
                        >
                          入社日 
                          {searchParams.sortBy === 'hireDate' && (
                            <i className={`bi bi-arrow-${searchParams.sortOrder === 'ASC' ? 'up' : 'down'} ms-1`}></i>
                          )}
                        </button>
                      </th>
                      <th scope="col">ステータス</th>
                      <th scope="col">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {employees.map((employee) => (
                      <tr key={employee.id}>
                        <td>{employee.id}</td>
                        <td>{employee.firstName} {employee.lastName}</td>
                        <td>{employee.email}</td>
                        <td>{employee.department?.name || '未配属'}</td>
                        <td>{employee.position}</td>
                        <td>{new Date(employee.hireDate).toLocaleDateString('ja-JP')}</td>
                        <td>
                          <span className={`badge ${employee.isActive ? 'bg-success' : 'bg-secondary'}`}>
                            {employee.isActive ? '在職中' : '退職済み'}
                          </span>
                        </td>
                        <td>
                          <div className="btn-group" role="group">
                            <button 
                              className="btn btn-sm btn-outline-info"
                              onClick={() => openDetailModal(employee)}
                              title="詳細表示"
                            >
                              <i className="bi bi-eye"></i>
                            </button>
                            <button 
                              className="btn btn-sm btn-outline-primary"
                              onClick={() => openEditModal(employee)}
                              title="編集"
                            >
                              <i className="bi bi-pencil"></i>
                            </button>
                            <button 
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => openDeleteModal(employee)}
                              title="削除"
                            >
                              <i className="bi bi-trash"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <nav aria-label="従業員一覧ページネーション" className="mt-4">
                  <div className="d-flex justify-content-between align-items-center flex-column flex-md-row gap-3">
                    <div className="text-muted">
                      {((pagination.currentPage - 1) * pagination.itemsPerPage) + 1}-
                      {Math.min(pagination.currentPage * pagination.itemsPerPage, pagination.totalItems)} 件目 / 
                      全 {pagination.totalItems} 件
                    </div>
                    <ul className="pagination mb-0">
                      <li className={`page-item ${!pagination.hasPreviousPage ? 'disabled' : ''}`}>
                        <button 
                          className="page-link"
                          onClick={() => handlePageChange(pagination.currentPage - 1)}
                          disabled={!pagination.hasPreviousPage || searchLoading}
                        >
                          <i className="bi bi-chevron-left"></i>
                        </button>
                      </li>
                      {generatePaginationItems()}
                      <li className={`page-item ${!pagination.hasNextPage ? 'disabled' : ''}`}>
                        <button 
                          className="page-link"
                          onClick={() => handlePageChange(pagination.currentPage + 1)}
                          disabled={!pagination.hasNextPage || searchLoading}
                        >
                          <i className="bi bi-chevron-right"></i>
                        </button>
                      </li>
                    </ul>
                  </div>
                </nav>
              )}
            </>
          )}
        </div>
      </div>

      {/* Add Employee Modal */}
      {showAddModal && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">新規従業員追加</h5>
                <button type="button" className="btn-close" onClick={closeModals}></button>
              </div>
              <EmployeeForm
                departments={departments}
                onSubmit={handleAddEmployee}
                onCancel={closeModals}
                submitting={submitting}
              />
            </div>
          </div>
        </div>
      )}

      {/* Edit Employee Modal */}
      {showEditModal && selectedEmployee && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">従業員情報編集</h5>
                <button type="button" className="btn-close" onClick={closeModals}></button>
              </div>
              <EmployeeForm
                employee={selectedEmployee}
                departments={departments}
                onSubmit={handleEditEmployee}
                onCancel={closeModals}
                submitting={submitting}
              />
            </div>
          </div>
        </div>
      )}

      {/* Employee Detail Modal */}
      {showDetailModal && selectedEmployee && (
        <EmployeeDetail
          employee={selectedEmployee}
          onClose={closeModals}
          onEdit={openEditModal}
        />
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedEmployee && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">従業員削除確認</h5>
                <button type="button" className="btn-close" onClick={closeModals}></button>
              </div>
              <div className="modal-body">
                <p>以下の従業員を削除してもよろしいですか？</p>
                <div className="alert alert-warning">
                  <strong>{selectedEmployee.firstName} {selectedEmployee.lastName}</strong><br />
                  <small>{selectedEmployee.email}</small>
                </div>
                <p className="text-danger">
                  <i className="bi bi-exclamation-triangle me-1"></i>
                  この操作は取り消すことができません。
                </p>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={closeModals}>
                  キャンセル
                </button>
                <button 
                  type="button" 
                  className="btn btn-danger" 
                  onClick={handleDeleteEmployee}
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-1" role="status"></span>
                      削除中...
                    </>
                  ) : (
                    '削除'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Employees;