import './LoadingSpinner.css';

function LoadingSpinner({ message = 'Loading...' }) {
  return (
    <div className="spinner-container">
      <div className="spinner-dots">
        <div className="spinner-dot dot-1"></div>
        <div className="spinner-dot dot-2"></div>
        <div className="spinner-dot dot-3"></div>
        <div className="spinner-dot dot-4"></div>
      </div>
      <p className="spinner-message">{message}</p>
    </div>
  );
}

export default LoadingSpinner;
