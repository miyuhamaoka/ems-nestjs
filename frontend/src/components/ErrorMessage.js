import React from 'react';

const ErrorMessage = ({ 
  error, 
  onRetry, 
  onDismiss,
  variant = 'danger',
  title = 'エラーが発生しました',
  showRetry = true,
  showDismiss = true
}) => {
  if (!error) return null;

  const getErrorMessage = (error) => {
    if (typeof error === 'string') return error;
    if (error?.response?.data?.message) return error.response.data.message;
    if (error?.message) return error.message;
    return '予期しないエラーが発生しました';
  };

  const getErrorDetails = (error) => {
    if (error?.response?.data?.details) {
      return Array.isArray(error.response.data.details) 
        ? error.response.data.details 
        : [error.response.data.details];
    }
    return null;
  };

  const errorMessage = getErrorMessage(error);
  const errorDetails = getErrorDetails(error);

  return (
    <div className={`alert alert-${variant} alert-dismissible fade show`} role="alert">
      <div className="d-flex align-items-start">
        <div className="me-2">
          <i className={`bi ${
            variant === 'danger' ? 'bi-exclamation-triangle' :
            variant === 'warning' ? 'bi-exclamation-circle' :
            variant === 'info' ? 'bi-info-circle' :
            'bi-check-circle'
          }`}></i>
        </div>
        <div className="flex-grow-1">
          <h6 className="alert-heading mb-1">{title}</h6>
          <p className="mb-2">{errorMessage}</p>
          
          {errorDetails && (
            <div className="mt-2">
              <small className="text-muted">詳細:</small>
              <ul className="mb-0 mt-1">
                {errorDetails.map((detail, index) => (
                  <li key={index} className="small">{detail}</li>
                ))}
              </ul>
            </div>
          )}
          
          {(showRetry || showDismiss) && (
            <div className="mt-3">
              {showRetry && onRetry && (
                <button 
                  className="btn btn-outline-danger btn-sm me-2"
                  onClick={onRetry}
                >
                  <i className="bi bi-arrow-clockwise me-1"></i>
                  再試行
                </button>
              )}
              {showDismiss && onDismiss && (
                <button 
                  className="btn btn-outline-secondary btn-sm"
                  onClick={onDismiss}
                >
                  <i className="bi bi-x me-1"></i>
                  閉じる
                </button>
              )}
            </div>
          )}
        </div>
        
        {showDismiss && onDismiss && (
          <button 
            type="button" 
            className="btn-close" 
            onClick={onDismiss}
            aria-label="Close"
          ></button>
        )}
      </div>
    </div>
  );
};

// Success message component
export const SuccessMessage = ({ 
  message, 
  onDismiss,
  title = '成功',
  autoHide = false,
  autoHideDelay = 5000
}) => {
  React.useEffect(() => {
    if (autoHide && onDismiss) {
      const timer = setTimeout(onDismiss, autoHideDelay);
      return () => clearTimeout(timer);
    }
  }, [autoHide, autoHideDelay, onDismiss]);

  if (!message) return null;

  return (
    <div className="alert alert-success alert-dismissible fade show" role="alert">
      <div className="d-flex align-items-center">
        <i className="bi bi-check-circle me-2"></i>
        <div className="flex-grow-1">
          <strong>{title}</strong> {message}
        </div>
        {onDismiss && (
          <button 
            type="button" 
            className="btn-close" 
            onClick={onDismiss}
            aria-label="Close"
          ></button>
        )}
      </div>
    </div>
  );
};

// Warning message component
export const WarningMessage = ({ 
  message, 
  onDismiss,
  title = '警告'
}) => {
  if (!message) return null;

  return (
    <div className="alert alert-warning alert-dismissible fade show" role="alert">
      <div className="d-flex align-items-center">
        <i className="bi bi-exclamation-triangle me-2"></i>
        <div className="flex-grow-1">
          <strong>{title}</strong> {message}
        </div>
        {onDismiss && (
          <button 
            type="button" 
            className="btn-close" 
            onClick={onDismiss}
            aria-label="Close"
          ></button>
        )}
      </div>
    </div>
  );
};

// Info message component
export const InfoMessage = ({ 
  message, 
  onDismiss,
  title = '情報'
}) => {
  if (!message) return null;

  return (
    <div className="alert alert-info alert-dismissible fade show" role="alert">
      <div className="d-flex align-items-center">
        <i className="bi bi-info-circle me-2"></i>
        <div className="flex-grow-1">
          <strong>{title}</strong> {message}
        </div>
        {onDismiss && (
          <button 
            type="button" 
            className="btn-close" 
            onClick={onDismiss}
            aria-label="Close"
          ></button>
        )}
      </div>
    </div>
  );
};

export default ErrorMessage;