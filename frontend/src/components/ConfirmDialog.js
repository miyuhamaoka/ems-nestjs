import React from 'react';

const ConfirmDialog = ({
  show,
  title = '確認',
  message,
  confirmText = '確認',
  cancelText = 'キャンセル',
  confirmVariant = 'primary',
  onConfirm,
  onCancel,
  loading = false,
  icon = 'bi-question-circle'
}) => {
  if (!show) return null;

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onCancel();
    }
  };

  return (
    <div 
      className="modal fade show d-block" 
      tabIndex="-1" 
      style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
      onClick={handleBackdropClick}
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">
              <i className={`bi ${icon} me-2`}></i>
              {title}
            </h5>
            <button 
              type="button" 
              className="btn-close" 
              onClick={onCancel}
              disabled={loading}
            ></button>
          </div>
          <div className="modal-body">
            {typeof message === 'string' ? (
              <p className="mb-0">{message}</p>
            ) : (
              message
            )}
          </div>
          <div className="modal-footer">
            <button 
              type="button" 
              className="btn btn-secondary" 
              onClick={onCancel}
              disabled={loading}
            >
              {cancelText}
            </button>
            <button 
              type="button" 
              className={`btn btn-${confirmVariant}`}
              onClick={onConfirm}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-1" role="status"></span>
                  処理中...
                </>
              ) : (
                confirmText
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Delete confirmation dialog
export const DeleteConfirmDialog = ({
  show,
  itemName,
  itemType = 'アイテム',
  onConfirm,
  onCancel,
  loading = false
}) => (
  <ConfirmDialog
    show={show}
    title="削除確認"
    message={
      <div>
        <p>以下の{itemType}を削除してもよろしいですか？</p>
        {itemName && (
          <div className="alert alert-warning">
            <strong>{itemName}</strong>
          </div>
        )}
        <p className="text-danger mb-0">
          <i className="bi bi-exclamation-triangle me-1"></i>
          この操作は取り消すことができません。
        </p>
      </div>
    }
    confirmText="削除"
    confirmVariant="danger"
    icon="bi-trash"
    onConfirm={onConfirm}
    onCancel={onCancel}
    loading={loading}
  />
);

// Save confirmation dialog
export const SaveConfirmDialog = ({
  show,
  message = '変更を保存しますか？',
  onConfirm,
  onCancel,
  loading = false
}) => (
  <ConfirmDialog
    show={show}
    title="保存確認"
    message={message}
    confirmText="保存"
    confirmVariant="primary"
    icon="bi-save"
    onConfirm={onConfirm}
    onCancel={onCancel}
    loading={loading}
  />
);

// Logout confirmation dialog
export const LogoutConfirmDialog = ({
  show,
  onConfirm,
  onCancel,
  loading = false
}) => (
  <ConfirmDialog
    show={show}
    title="ログアウト確認"
    message="ログアウトしてもよろしいですか？"
    confirmText="ログアウト"
    confirmVariant="warning"
    icon="bi-box-arrow-right"
    onConfirm={onConfirm}
    onCancel={onCancel}
    loading={loading}
  />
);

export default ConfirmDialog;