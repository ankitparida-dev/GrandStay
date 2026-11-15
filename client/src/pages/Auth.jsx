import { useState, useContext } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { GoogleLogin } from '@react-oauth/google'; // <-- IMPORT GOOGLE LOGIN

const Auth = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const isLogin = searchParams.get('mode') !== 'register';
    const [formData, setFormData] = useState({ name: '', email: '', password: '' });
    const [isLoading, setIsLoading] = useState(false);
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    // Standard Email/Password Login & Register
    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        
        try {
            const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
            const res = await axios.post(endpoint, formData);
            
            if (isLogin) {
                login(res.data.user, res.data.token);
                navigate('/');
            } else {
                alert("Account created! Please login.");
                setSearchParams({});
            }
        } catch (err) {
            alert(err.response?.data?.message || "An error occurred");
        } finally {
            setIsLoading(false);
        }
    };

    // NEW: Google Login Success Handler
    const handleGoogleSuccess = async (credentialResponse) => {
        try {
            // Send the Google credential to your backend
            const res = await axios.post('/api/auth/google', {
                credential: credentialResponse.credential
            });
            
            // Log the user in using your existing context
            login(res.data.user, res.data.token);
            navigate('/');
        } catch (err) {
            console.error("Google login error:", err);
            alert("Google Login Failed. Please try again.");
        }
    };

    return (
        <div className="min-h-screen bg-brandNavy flex items-center justify-center px-4 relative overflow-hidden">
            {/* Background Glow Effects */}
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brandGold/10 rounded-full blur-[100px]"></div>
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-brandGold/5 rounded-full blur-[100px]"></div>
            
            <div className="bg-brandNavyLight border border-brandGold/30 p-10 rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.5)] w-full max-w-md relative z-10">
                <h2 className="font-serif text-4xl text-center text-white mb-2">
                    {isLogin ? 'Welcome Back' : 'Join GrandStay'}
                </h2>
                <p className="text-center text-gray-400 mb-8 text-sm">
                    {isLogin ? 'Enter your details to access your account' : 'Create an account to start booking'}
                </p>
                
                <form onSubmit={handleSubmit} className="space-y-5">
                    {!isLogin && (
                        <div>
                            <label className="block text-xs font-semibold text-brandGold mb-2 uppercase tracking-wide">Full Name</label>
                            <input 
                                type="text" 
                                required 
                                disabled={isLoading}
                                onChange={(e) => setFormData({...formData, name: e.target.value})} 
                                className="w-full bg-brandNavy border border-brandGold/30 text-white p-3 rounded-md focus:outline-none focus:border-brandGold focus:ring-1 focus:ring-brandGold transition-all disabled:opacity-50" 
                            />
                        </div>
                    )}
                    <div>
                        <label className="block text-xs font-semibold text-brandGold mb-2 uppercase tracking-wide">Email Address</label>
                        <input 
                            type="email" 
                            required 
                            disabled={isLoading}
                            onChange={(e) => setFormData({...formData, email: e.target.value})} 
                            className="w-full bg-brandNavy border border-brandGold/30 text-white p-3 rounded-md focus:outline-none focus:border-brandGold focus:ring-1 focus:ring-brandGold transition-all disabled:opacity-50" 
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-brandGold mb-2 uppercase tracking-wide">Password</label>
                        <input 
                            type="password" 
                            required 
                            disabled={isLoading}
                            onChange={(e) => setFormData({...formData, password: e.target.value})} 
                            className="w-full bg-brandNavy border border-brandGold/30 text-white p-3 rounded-md focus:outline-none focus:border-brandGold focus:ring-1 focus:ring-brandGold transition-all disabled:opacity-50" 
                        />
                    </div>
                    
                    <button 
                        type="submit" 
                        disabled={isLoading} 
                        className="w-full bg-gradient-to-r from-brandGoldDark via-brandGold to-brandGoldLight text-brandNavy py-4 rounded-md font-bold text-lg shadow-[0_4px_14px_0_rgba(201,158,86,0.39)] hover:shadow-[0_6px_20px_rgba(201,158,86,0.23)] hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-70 disabled:hover:translate-y-0 disabled:cursor-not-allowed flex justify-center items-center gap-2 mt-4"
                    >
                        {isLoading ? (
                            <>
                                <svg className="animate-spin h-5 w-5 text-brandNavy" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                Processing...
                            </>
                        ) : (isLogin ? 'Sign In' : 'Create Account')}
                    </button>
                </form>

                {/* ========================================= */}
                {/* GOOGLE SIGN-IN SECTION                    */}
                {/* ========================================= */}
                <div className="mt-8">
                    <div className="relative flex items-center justify-center mb-6">
                        <div className="absolute border-t border-brandGold/20 w-full"></div>
                        <span className="bg-brandNavyLight px-4 text-xs text-gray-500 uppercase relative z-10">
                            Or continue with
                        </span>
                    </div>
                    
                    <div className="flex justify-center">
                        <GoogleLogin
                            onSuccess={handleGoogleSuccess}
                            onError={() => alert('Google Login Failed')}
                            theme="filled_black"
                            shape="pill"
                            text="continue_with"
                        />
                    </div>
                </div>
                {/* ========================================= */}

                <p className="text-center mt-6 text-sm text-gray-400">
                    {isLogin ? "Don't have an account? " : "Already have an account? "}
                    <button onClick={() => setSearchParams(isLogin ? { mode: 'register' } : {})} className="text-brandGold font-bold hover:text-brandGoldLight transition ml-1">
                        {isLogin ? 'Sign Up' : 'Log In'}
                    </button>
                </p>
            </div>
        </div>
    );
};

export default Auth;