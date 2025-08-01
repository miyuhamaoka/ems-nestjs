import React, { useState, useEffect } from 'react';

const EmployeeForm = ({ 
  employee = null, 
  departments = [], 
  onSubmit, 
  onCancel, 
  submitting = false,
  title = "従業員情報"
}) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    position: '',
    hireDate: '',
    salary: '',
    departmentId: ''
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (employee) {
      setFormData({
        firstName: employee.firstName || '',
        lastName: employee.lastName || '',
        email: employee.email || '',
        phone: employee.phone || '',
        position: employee.position || '',
        hireDate: employee.hireDate || '',
        salary: employee.salary || '',
        departmentId: employee.department?.id || ''
      });
    }
  }, [employee]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = '姓は必須です';
    } else if (formData.firstName.length > 50) {
      newErrors.firstName = '姓は50文字以内で入力してください';
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = '名は必須です';
    } else if (formData.lastName.length > 50) {
      newErrors.lastName = '名は50文字以内で入力してください';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'メールアドレスは必須です';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = '有効なメールアドレスを入力してください';
    } else if (formData.email.length > 255) {
      newErrors.email = 'メールアドレスは255文字以内で入力してください';
    }

    if (formData.phone && formData.phone.length > 20) {
      newErrors.phone = '電話番号は20文字以内で入力してください';
    }

    if (!formData.position.trim()) {
      newErrors.position = '職位は必須です';
    } else if (formData.position.length > 100) {
      newErrors.position = '職位は100文字以内で入力してください';
    }

    if (!formData.hireDate) {
      newErrors.hireDate = '入社日は必須です';
    } else if (new Date(formData.hireDate) > new Date()) {
      newErrors.hireDate = '入社日は今日以前の日付を入力してください';
    }

    if (formData.salary && (isNaN(formData.salary) || parseFloat(formData.salary) < 0)) {
      newErrors.salary = '給与は0以上の数値を入力してください';
    } else if (formData.salary && parseFloat(formData.salary) > 10000000) {
      newErrors.salary = '給与は10,000,000以下で入力してください';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const submitData = {
      ...formData,
      salary: formData.salary ? parseFloat(formData.salary) : undefined,
      departmentId: formData.departmentId ? parseInt(formData.departmentId) : undefined
    };

    onSubmit(submitData);
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="modal-body">
        <div className="row">
          <div className="col-md-6 mb-3">
            <label htmlFor="firstName" className="form-label">
              姓 <span className="text-danger">*</span>
            </label>
            <input 
              type="text"
              className={`form-control ${errors.firstName ? 'is-invalid' : ''}`}
              id="firstName"
              name="firstName"
              value={formData.firstName}
              onChange={handleInputChange}
              maxLength="50"
              placeholder="田中"
              disabled={submitting}
            />
            {errors.firstName && (
              <div className="invalid-feedback">{errors.firstName}</div>
            )}
          </div>
          <div className="col-md-6 mb-3">
            <label htmlFor="lastName" className="form-label">
              名 <span className="text-danger">*</span>
            </label>
            <input 
              type="text"
              className={`form-control ${errors.lastName ? 'is-invalid' : ''}`}
              id="lastName"
              name="lastName"
              value={formData.lastName}
              onChange={handleInputChange}
              maxLength="50"
              placeholder="太郎"
              disabled={submitting}
            />
            {errors.lastName && (
              <div className="invalid-feedback">{errors.lastName}</div>
            )}
          </div>
        </div>
        
        <div className="mb-3">
          <label htmlFor="email" className="form-label">
            メールアドレス <span className="text-danger">*</span>
          </label>
          <input 
            type="email"
            className={`form-control ${errors.email ? 'is-invalid' : ''}`}
            id="email"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            maxLength="255"
            placeholder="taro.tanaka@example.com"
            disabled={submitting}
          />
          {errors.email && (
            <div className="invalid-feedback">{errors.email}</div>
          )}
        </div>
        
        <div className="row">
          <div className="col-md-6 mb-3">
            <label htmlFor="phone" className="form-label">電話番号</label>
            <input 
              type="tel"
              className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              maxLength="20"
              placeholder="090-1234-5678"
              disabled={submitting}
            />
            {errors.phone && (
              <div className="invalid-feedback">{errors.phone}</div>
            )}
          </div>
          <div className="col-md-6 mb-3">
            <label htmlFor="position" className="form-label">
              職位 <span className="text-danger">*</span>
            </label>
            <input 
              type="text"
              className={`form-control ${errors.position ? 'is-invalid' : ''}`}
              id="position"
              name="position"
              value={formData.position}
              onChange={handleInputChange}
              maxLength="100"
              placeholder="エンジニア"
              disabled={submitting}
            />
            {errors.position && (
              <div className="invalid-feedback">{errors.position}</div>
            )}
          </div>
        </div>
        
        <div className="row">
          <div className="col-md-6 mb-3">
            <label htmlFor="hireDate" className="form-label">
              入社日 <span className="text-danger">*</span>
            </label>
            <input 
              type="date"
              className={`form-control ${errors.hireDate ? 'is-invalid' : ''}`}
              id="hireDate"
              name="hireDate"
              value={formData.hireDate}
              onChange={handleInputChange}
              max={new Date().toISOString().split('T')[0]}
              disabled={submitting}
            />
            {errors.hireDate && (
              <div className="invalid-feedback">{errors.hireDate}</div>
            )}
          </div>
          <div className="col-md-6 mb-3">
            <label htmlFor="salary" className="form-label">給与</label>
            <div className="input-group">
              <span className="input-group-text">¥</span>
              <input 
                type="number"
                className={`form-control ${errors.salary ? 'is-invalid' : ''}`}
                id="salary"
                name="salary"
                value={formData.salary}
                onChange={handleInputChange}
                min="0"
                max="10000000"
                placeholder="5000000"
                disabled={submitting}
              />
              {errors.salary && (
                <div className="invalid-feedback">{errors.salary}</div>
              )}
            </div>
            <div className="form-text">年収を入力してください（任意）</div>
          </div>
        </div>
        
        <div className="mb-3">
          <label htmlFor="departmentId" className="form-label">部署</label>
          <select 
            className="form-select"
            id="departmentId"
            name="departmentId"
            value={formData.departmentId}
            onChange={handleInputChange}
            disabled={submitting}
          >
            <option value="">選択してください</option>
            {departments.map(dept => (
              <option key={dept.id} value={dept.id}>{dept.name}</option>
            ))}
          </select>
          <div className="form-text">部署を選択してください（任意）</div>
        </div>

        {employee && (
          <div className="alert alert-info">
            <small>
              <strong>作成日時:</strong> {new Date(employee.createdAt).toLocaleString('ja-JP')}<br />
              <strong>最終更新:</strong> {new Date(employee.updatedAt).toLocaleString('ja-JP')}
            </small>
          </div>
        )}
      </div>
      
      <div className="modal-footer">
        <button 
          type="button" 
          className="btn btn-secondary" 
          onClick={onCancel}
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
              <span className="spinner-border spinner-border-sm me-1" role="status"></span>
              {employee ? '更新中...' : '追加中...'}
            </>
          ) : (
            employee ? '更新' : '追加'
          )}
        </button>
      </div>
    </form>
  );
};

export default EmployeeForm;