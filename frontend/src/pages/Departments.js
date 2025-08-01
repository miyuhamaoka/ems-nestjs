import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Departments = () => {
  const navigate = useNavigate();
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  
  // Form states
  const [formData, setFormData] = useState({
    name: '',
    description: ''
  });
  const [submitting, setSubmitting] = useState(false);

  // Fetch departments
  const fetchDepartments = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/departments');
      setDepartments(response.data.data || response.data || []);
      setError('');
    } catch (error) {
      console.error('Failed to fetch departments:', error);
      setError('部署データの取得に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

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

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      name: '',
      description: ''
    });
  };

  // Handle add department
  const handleAddDepartment = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await axios.post('/departments', formData);
      setSuccess('部署が正常に追加されました');
      setShowAddModal(false);
      resetForm();
      fetchDepartments();
    } catch (error) {
      console.error('Failed to add department:', error);
      setError(error.response?.data?.message || '部署の追加に失敗しました');
    } finally {
      setSubmitting(false);
    }
  };

  // Handle edit department
  const handleEditDepartment = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await axios.patch(`/departments/${selectedDepartment.id}`, formData);
      setSuccess('部署情報が正常に更新されました');
      setShowEditModal(false);
      setSelectedDepartment(null);
      resetForm();
      fetchDepartments();
    } catch (error) {
      console.error('Failed to update department:', error);
      setError(error.response?.data?.message || '部署の更新に失敗しました');
    } finally {
      setSubmitting(false);
    }
  };

  // Handle delete department
  const handleDeleteDepartment = async () => {
    setSubmitting(true);

    try {
      await axios.delete(`/departments/${selectedDepartment.id}`);
      setSuccess('部署が正常に削除されました');
      setShowDeleteModal(false);
      setSelectedDepartment(null);
      fetchDepartments();
    } catch (error) {
      console.error('Failed to delete department:', error);
      setError(error.response?.data?.message || '部署の削除に失敗しました');
    } finally {
      setSubmitting(false);
    }
  };

  // Open edit modal
  const openEditModal = (department) => {
    setSelectedDepartment(department);
    setFormData({
      name: department.name,
      description: department.description || ''
    });
    setShowEditModal(true);
  };

  // Open delete modal
  const openDeleteModal = (department) => {
    setSelectedDepartment(department);
    setShowDeleteModal(true);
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

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>部署管理</h1>
        <button 
          className="btn btn-primary"
          onClick={() => setShowAddModal(true)}
        >
          <i className="bi bi-plus-circle me-2"></i>
          新しい部署を追加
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

      {/* Departments Grid */}
      <div className="row">
        {departments.length === 0 ? (
          <div className="col-12">
            <div className="alert alert-info text-center">
              部署が登録されていません。新しい部署を追加してください。
            </div>
          </div>
        ) : (
          departments.map(department => (
            <div key={department.id} className="col-md-6 col-lg-4 mb-4">
              <div className="card h-100">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <h5 className="card-title">{department.name}</h5>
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
                            onClick={() => navigate(`/departments/${department.id}`)}
                          >
                            <i className="bi bi-eye me-2"></i>詳細表示
                          </button>
                        </li>
                        <li>
                          <button 
                            className="dropdown-item"
                            onClick={() => openEditModal(department)}
                          >
                            <i className="bi bi-pencil me-2"></i>編集
                          </button>
                        </li>
                        <li>
                          <button 
                            className="dropdown-item text-danger"
                            onClick={() => openDeleteModal(department)}
                          >
                            <i className="bi bi-trash me-2"></i>削除
                          </button>
                        </li>
                      </ul>
                    </div>
                  </div>
                  
                  {department.description && (
                    <p className="card-text text-muted mb-3">
                      {department.description}
                    </p>
                  )}
                  
                  <div className="d-flex justify-content-between align-items-center">
                    <span className="badge bg-primary">
                      従業員数: {department.employeeCount || 0}
                    </span>
                    <span className={`badge ${department.isActive ? 'bg-success' : 'bg-secondary'}`}>
                      {department.isActive ? 'アクティブ' : '非アクティブ'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Department Modal */}
      <div className={`modal fade ${showAddModal ? 'show' : ''}`} 
           style={{ display: showAddModal ? 'block' : 'none' }}
           tabIndex="-1">
        <div className="modal-dialog">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">新しい部署を追加</h5>
              <button 
                type="button" 
                className="btn-close"
                onClick={() => {
                  setShowAddModal(false);
                  resetForm();
                }}
              ></button>
            </div>
            <form onSubmit={handleAddDepartment}>
              <div className="modal-body">
                <div className="mb-3">
                  <label htmlFor="name" className="form-label">部署名 *</label>
                  <input
                    type="text"
                    className="form-control"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    maxLength="100"
                  />
                </div>
                <div className="mb-3">
                  <label htmlFor="description" className="form-label">説明</label>
                  <textarea
                    className="form-control"
                    id="description"
                    name="description"
                    rows="3"
                    value={formData.description}
                    onChange={handleInputChange}
                    maxLength="500"
                  ></textarea>
                </div>
              </div>
              <div className="modal-footer">
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => {
                    setShowAddModal(false);
                    resetForm();
                  }}
                  disabled={submitting}
                >
                  キャンセル
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      追加中...
                    </>
                  ) : (
                    '追加'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Edit Department Modal */}
      <div className={`modal fade ${showEditModal ? 'show' : ''}`} 
           style={{ display: showEditModal ? 'block' : 'none' }}
           tabIndex="-1">
        <div className="modal-dialog">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">部署を編集</h5>
              <button 
                type="button" 
                className="btn-close"
                onClick={() => {
                  setShowEditModal(false);
                  setSelectedDepartment(null);
                  resetForm();
                }}
              ></button>
            </div>
            <form onSubmit={handleEditDepartment}>
              <div className="modal-body">
                <div className="mb-3">
                  <label htmlFor="editName" className="form-label">部署名 *</label>
                  <input
                    type="text"
                    className="form-control"
                    id="editName"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    maxLength="100"
                  />
                </div>
                <div className="mb-3">
                  <label htmlFor="editDescription" className="form-label">説明</label>
                  <textarea
                    className="form-control"
                    id="editDescription"
                    name="description"
                    rows="3"
                    value={formData.description}
                    onChange={handleInputChange}
                    maxLength="500"
                  ></textarea>
                </div>
              </div>
              <div className="modal-footer">
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => {
                    setShowEditModal(false);
                    setSelectedDepartment(null);
                    resetForm();
                  }}
                  disabled={submitting}
                >
                  キャンセル
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      更新中...
                    </>
                  ) : (
                    '更新'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <div className={`modal fade ${showDeleteModal ? 'show' : ''}`} 
           style={{ display: showDeleteModal ? 'block' : 'none' }}
           tabIndex="-1">
        <div className="modal-dialog">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">部署の削除確認</h5>
              <button 
                type="button" 
                className="btn-close"
                onClick={() => {
                  setShowDeleteModal(false);
                  setSelectedDepartment(null);
                }}
              ></button>
            </div>
            <div className="modal-body">
              <p>
                部署「<strong>{selectedDepartment?.name}</strong>」を削除してもよろしいですか？
              </p>
              <div className="alert alert-warning">
                <i className="bi bi-exclamation-triangle me-2"></i>
                この操作は取り消すことができません。所属する従業員がいる場合は削除できません。
              </div>
            </div>
            <div className="modal-footer">
              <button 
                type="button" 
                className="btn btn-secondary"
                onClick={() => {
                  setShowDeleteModal(false);
                  setSelectedDepartment(null);
                }}
                disabled={submitting}
              >
                キャンセル
              </button>
              <button 
                type="button" 
                className="btn btn-danger"
                onClick={handleDeleteDepartment}
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2"></span>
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

      {/* Modal Backdrop */}
      {(showAddModal || showEditModal || showDeleteModal) && (
        <div className="modal-backdrop fade show"></div>
      )}
    </div>
  );
};

export default Departments;