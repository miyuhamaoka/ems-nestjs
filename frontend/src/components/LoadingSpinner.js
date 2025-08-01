import React from 'react';

const LoadingSpinner = ({ 
  size = 'md', 
  text = '読み込み中...', 
  fullScreen = false,
  color = 'primary'
}) => {
  const sizeClass = {
    sm: 'spinner-border-sm',
    md: '',
    lg: 'spinner-border-lg'
  }[size] || '';

  const spinnerElement = (
    <div className="text-center">
      <div className={`spinner-border text-${color} ${sizeClass}`} role="status">
        <span className="visually-hidden">{text}</span>
      </div>
      {text && (
        <p className="mt-2 text-muted">{text}</p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div 
        className="d-flex justify-content-center align-items-center position-fixed top-0 start-0 w-100 h-100"
        style={{ 
          backgroundColor: 'rgba(255, 255, 255, 0.8)', 
          zIndex: 9999 
        }}
      >
        {spinnerElement}
      </div>
    );
  }

  return (
    <div className="d-flex justify-content-center align-items-center py-5">
      {spinnerElement}
    </div>
  );
};

// Inline spinner for buttons
export const InlineSpinner = ({ size = 'sm', className = '' }) => (
  <span 
    className={`spinner-border spinner-border-${size} me-1 ${className}`} 
    role="status" 
    aria-hidden="true"
  ></span>
);

// Page loading spinner
export const PageLoader = ({ text = 'ページを読み込んでいます...' }) => (
  <div 
    className="d-flex justify-content-center align-items-center"
    style={{ minHeight: '60vh' }}
  >
    <div className="text-center">
      <div className="spinner-border text-primary mb-3" style={{ width: '3rem', height: '3rem' }}>
        <span className="visually-hidden">{text}</span>
      </div>
      <h5 className="text-muted">{text}</h5>
    </div>
  </div>
);

// Card loading skeleton
export const CardSkeleton = ({ count = 1 }) => (
  <>
    {Array.from({ length: count }).map((_, index) => (
      <div key={index} className="card mb-3">
        <div className="card-body">
          <div className="d-flex align-items-center">
            <div 
              className="bg-light rounded me-3"
              style={{ width: '60px', height: '60px' }}
            ></div>
            <div className="flex-grow-1">
              <div className="bg-light rounded mb-2" style={{ height: '20px', width: '70%' }}></div>
              <div className="bg-light rounded" style={{ height: '16px', width: '50%' }}></div>
            </div>
          </div>
        </div>
      </div>
    ))}
  </>
);

// Table loading skeleton
export const TableSkeleton = ({ rows = 5, columns = 4 }) => (
  <div className="table-responsive">
    <table className="table">
      <thead>
        <tr>
          {Array.from({ length: columns }).map((_, index) => (
            <th key={index}>
              <div className="bg-light rounded" style={{ height: '20px' }}></div>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <tr key={rowIndex}>
            {Array.from({ length: columns }).map((_, colIndex) => (
              <td key={colIndex}>
                <div className="bg-light rounded" style={{ height: '16px' }}></div>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export default LoadingSpinner;