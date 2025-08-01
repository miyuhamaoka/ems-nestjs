import React from 'react';

const EmployeeDetail = ({ employee, onClose, onEdit }) => {
  if (!employee) return null;

  return (
    <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-lg">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">従業員詳細</h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>
          <div className="modal-body">
            <div className="row">
              <div className="col-md-6">
                <div className="card h-100">
                  <div className="card-header">
                    <h6 className="mb-0">基本情報</h6>
                  </div>
                  <div className="card-body">
                    <div className="mb-3">
                      <label className="form-label text-muted">従業員ID</label>
                      <p className="mb-0">{employee.id}</p>
                    </div>
                    <div className="mb-3">
                      <label className="form-label text-muted">氏名</label>
                      <p className="mb-0">{employee.firstName} {employee.lastName}</p>
                    </div>
                    <div className="mb-3">
                      <label className="form-label text-muted">メールアドレス</label>
                      <p className="mb-0">
                        <a href={`mailto:${employee.email}`}>{employee.email}</a>
                      </p>
                    </div>
                    <div className="mb-3">
                      <label className="form-label text-muted">電話番号</label>
                      <p className="mb-0">
                        {employee.phone ? (
                          <a href={`tel:${employee.phone}`}>{employee.phone}</a>
                        ) : (
                          <span className="text-muted">未登録</span>
                        )}
                      </p>
                    </div>
                    <div className="mb-0">
                      <label className="form-label text-muted">ステータス</label>
                      <p className="mb-0">
                        <span className={`badge ${employee.isActive ? 'bg-success' : 'bg-secondary'}`}>
                          {employee.isActive ? '在職中' : '退職済み'}
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-md-6">
                <div className="card h-100">
                  <div className="card-header">
                    <h6 className="mb-0">勤務情報</h6>
                  </div>
                  <div className="card-body">
                    <div className="mb-3">
                      <label className="form-label text-muted">職位</label>
                      <p className="mb-0">{employee.position}</p>
                    </div>
                    <div className="mb-3">
                      <label className="form-label text-muted">部署</label>
                      <p className="mb-0">
                        {employee.department ? (
                          <span className="badge bg-primary">{employee.department.name}</span>
                        ) : (
                          <span className="text-muted">未配属</span>
                        )}
                      </p>
                    </div>
                    <div className="mb-3">
                      <label className="form-label text-muted">入社日</label>
                      <p className="mb-0">{new Date(employee.hireDate).toLocaleDateString('ja-JP')}</p>
                    </div>
                    <div className="mb-3">
                      <label className="form-label text-muted">勤続年数</label>
                      <p className="mb-0">
                        {Math.floor((new Date() - new Date(employee.hireDate)) / (365.25 * 24 * 60 * 60 * 1000))}年
                      </p>
                    </div>
                    {employee.salary && (
                      <div className="mb-0">
                        <label className="form-label text-muted">給与</label>
                        <p className="mb-0">¥{employee.salary.toLocaleString()}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
            
            {employee.department && employee.department.description && (
              <div className="card mt-3">
                <div className="card-header">
                  <h6 className="mb-0">部署情報</h6>
                </div>
                <div className="card-body">
                  <div className="mb-3">
                    <label className="form-label text-muted">部署名</label>
                    <p className="mb-0">{employee.department.name}</p>
                  </div>
                  <div className="mb-0">
                    <label className="form-label text-muted">部署説明</label>
                    <p className="mb-0">{employee.department.description}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="card mt-3">
              <div className="card-header">
                <h6 className="mb-0">システム情報</h6>
              </div>
              <div className="card-body">
                <div className="row">
                  <div className="col-md-6">
                    <div className="mb-0">
                      <label className="form-label text-muted">作成日時</label>
                      <p className="mb-0">
                        {new Date(employee.createdAt).toLocaleString('ja-JP')}
                      </p>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="mb-0">
                      <label className="form-label text-muted">最終更新日時</label>
                      <p className="mb-0">
                        {new Date(employee.updatedAt).toLocaleString('ja-JP')}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              閉じる
            </button>
            <button type="button" className="btn btn-primary" onClick={() => onEdit(employee)}>
              <i className="bi bi-pencil me-1"></i>編集
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeDetail;