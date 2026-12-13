import { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

const ForgotPassword = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(1); // 1 = Enter Email, 2 = Reset Password
    const [email, setEmail] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Step 1: Verify Email
    const handleCheckEmail = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setMessage('');
        
        try {
            const res = await axios.post('/api/auth/check-email', { email });
            setMessage(res.data.message);
            setStep(2); // Move to password reset step
        } catch (err) {
            setError(err.response?.data?.message || "Email not found");
        } finally {
            setLoading(false);
        }
    };

    // Step 2: Reset Password
    const handleResetPassword = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setMessage('');
        
        try {
            const res = await axios.post('/api/auth/reset-password-direct', { email, newPassword });
            setMessage(res.data.message);
            setTimeout(() => navigate('/auth'), 2000); // Redirect to login
        } catch (err) {
            setError(err.response?.data?.message || "Failed to reset password");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-brandNavy flex items-center justify-center px-4">
            <div className="bg-brandNavyLight border border-brandGold/30 p-10 rounded-2xl shadow-2xl w-full max-w-md">
                <h2 className="font-serif text-3xl text-center text-white mb-6">
                    {step === 1 ? 'Forgot Password' : 'Reset Password'}
                </h2>
                
                {step === 1 ? (
                    <form onSubmit={handleCheckEmail} className="space-y-4">
                        <p className="text-center text-gray-400 mb-4 text-sm">Enter your registered email to continue.</p>
                        <input 
                            type="email" 
                            placeholder="Your email address" 
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="w-full bg-brandNavy border border-brandGold/30 text-white p-3 rounded-md focus:outline-none focus:border-brandGold" 
                        />
                        <button type="submit" disabled={loading} className="w-full bg-brandGold text-brandNavy py-3 rounded-md font-bold hover:bg-brandGoldLight transition disabled:opacity-50">
                            {loading ? 'Checking...' : 'Continue'}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleResetPassword} className="space-y-4">
                        <p className="text-center text-gray-400 mb-4 text-sm">Enter a new password for <strong>{email}</strong></p>
                        <input 
                            type="password" 
                            placeholder="New Password" 
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            required
                            minLength="6"
                            className="w-full bg-brandNavy border border-brandGold/30 text-white p-3 rounded-md focus:outline-none focus:border-brandGold" 
                        />
                        <button type="submit" disabled={loading} className="w-full bg-brandGold text-brandNavy py-3 rounded-md font-bold hover:bg-brandGoldLight transition disabled:opacity-50">
                            {loading ? 'Resetting...' : 'Reset Password'}
                        </button>
                    </form>
                )}

                {message && <p className="text-center text-green-400 mt-4 text-sm">{message}</p>}
                {error && <p className="text-center text-red-400 mt-4 text-sm">{error}</p>}
                
                <p className="text-center mt-6 text-sm text-gray-400">
                    <Link to="/auth" className="text-brandGold font-bold hover:underline">Back to Login</Link>
                </p>
            </div>
        </div>
    );
};

export default ForgotPassword;