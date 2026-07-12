import React, { useEffect } from 'react';
import { CheckCircle, XCircle, X } from 'lucide-react';

export default function Toast({ message, type, onClose, duration = 4000 }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [onClose, duration]);

  const isSuccess = type === 'success';

  return (
    <div className={`toast ${isSuccess ? 'toast-success' : 'toast-error'}`}>
      {isSuccess ? <CheckCircle size={18} /> : <XCircle size={18} />}
      <span className="toast-message">{message}</span>
      <X size={16} className="toast-close" onClick={onClose} />
    </div>
  );
}
