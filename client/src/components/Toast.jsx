import { useEffect } from 'react';

const Toast = ({ message, type, onClose }) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            onClose();
        }, 5000); // Auto close after 5 seconds
        return () => clearTimeout(timer);
    }, [onClose]);

    return (
        <div className="fixed top-24 right-6 z-[9999] animate-slide-in">
            <div 
                className="flex items-center p-4 rounded-lg shadow-2xl border"
                style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: type === 'success' ? 'var(--accent-color)' : '#b54738',
                    color: 'var(--text-primary)'
                }}
            >
                <div className="mr-3 text-2xl">
                    {type === 'success' ? '🔔' : '⚠️'}
                </div>
                <div>
                    <h4 
                        className="font-bold" 
                        style={{ color: type === 'success' ? 'var(--accent-color)' : '#b54738' }}
                    >
                        {type === 'success' ? 'New Notification' : 'Error'}
                    </h4>
                    <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                        {message}
                    </p>
                </div>
                <button 
                    onClick={onClose} 
                    className="ml-6 text-xl hover:opacity-70 transition-opacity"
                    style={{ color: 'var(--text-muted)' }}
                >
                    &times;
                </button>
            </div>
        </div>
    );
};

export default Toast;