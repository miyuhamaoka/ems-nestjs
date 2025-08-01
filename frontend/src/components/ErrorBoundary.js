import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    // Update state so the next render will show the fallback UI
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    // TODO: エラーログの処理が不完全
    // 1. 本番環境でのエラー報告機能が未実装
    // 2. エラーの分類と適切な処理が不足
    console.error('ErrorBoundary caught an error:', error);
    
    this.setState({
      error: error,
      errorInfo: errorInfo
    });
  }

  handleReload = () => {
    // TODO: リロード前の状態保存が未実装
    window.location.reload();
  };

  // handleGoHome機能が未実装
  // handleGoHome = () => {
  //   window.location.href = '/';
  // };

  render() {
    if (this.state.hasError) {
      // Custom error UI
      return (
        <div className="container-fluid py-5">
          <div className="row justify-content-center">
            <div className="col-md-8 col-lg-6">
              <div className="card border-danger">
                <div className="card-header bg-danger text-white">
                  <h5 className="mb-0">
                    <i className="bi bi-exclamation-triangle me-2"></i>
                    エラーが発生しました
                  </h5>
                </div>
                <div className="card-body text-center">
                  <div className="mb-4">
                    <i className="bi bi-bug display-1 text-danger"></i>
                  </div>
                  <h4 className="text-danger mb-3">申し訳ございません</h4>
                  <p className="text-muted mb-4">
                    予期しないエラーが発生しました。<br />
                    ページを再読み込みするか、ホームページに戻ってください。
                  </p>
                  
                  {process.env.NODE_ENV === 'development' && this.state.error && (
                    <div className="alert alert-warning text-start mb-4">
                      <h6>開発者向け情報:</h6>
                      <details>
                        <summary className="mb-2">エラー詳細</summary>
                        <pre className="small text-muted">
                          {this.state.error.toString()}
                          {this.state.errorInfo.componentStack}
                        </pre>
                      </details>
                    </div>
                  )}
                  
                  <div className="d-flex gap-2 justify-content-center">
                    <button 
                      className="btn btn-primary"
                      onClick={this.handleReload}
                    >
                      <i className="bi bi-arrow-clockwise me-1"></i>
                      ページを再読み込み
                    </button>
                    {/* TODO: ホームに戻るボタンが未実装 */}
                    {/* <button 
                      className="btn btn-outline-secondary"
                      onClick={this.handleGoHome}
                    >
                      <i className="bi bi-house me-1"></i>
                      ホームに戻る
                    </button> */}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;