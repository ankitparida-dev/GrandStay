import { useState, useContext } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const Auth = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const isLogin = searchParams.get('mode') !== 'register';
    const [formData, setFormData] = useState({ name: '', email: '', password: '' });
    const [isLoading, setIsLoading] = useState(false); // <-- Added loading state
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true); // <-- Start loading
        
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
            alert(err.response?.data?.message || "Error occurred");
        } finally {
            setIsLoading(false); // <-- Stop loading (runs whether it succeeds or fails)
        }
    };

    return (
        <div className="min-h-[90vh] bg-navy flex items-center justify-center px-4 relative overflow-hidden">
            {/* Background Glow */}
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gold/10 rounded-full blur-3xl"></div>
            
            <div className="bg-[#0f172a] border border-gray-800 p-10 rounded-2xl shadow-2xl w-full max-w-md relative z-10">
                <h2 className="font-serif text-4xl text-center text-white mb-2">
                    {isLogin ? 'Welcome Back' : 'Create Account'}
                </h2>
                <p className="text-center text-gray-400 mb-8">
                    {isLogin ? 'Login to manage your bookings' : 'Join GrandStay to book exclusive stays'}
                </p>
                
                <form onSubmit={handleSubmit}>
                    {!isLogin && (
                        <div className="mb-5">
                            <label className="block text-sm font-semibold text-gray-300 mb-2">Full Name</label>
                            <input 
                                type="text" 
                                required 
                                disabled={isLoading}
                                onChange={(e) => setFormData({...formData, name: e.target.value})} 
                                className="w-full bg-navy border border-gray-700 text-white p-3 rounded-md focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-all disabled:opacity-50" 
                            />
                        </div>
                    )}
                    <div className="mb-5">
                        <label className="block text-sm font-semibold text-gray-300 mb-2">Email Address</label>
                        <input 
                            type="email" 
                            required 
                            disabled={isLoading}
                            onChange={(e) => setFormData({...formData, email: e.target.value})} 
                            className="w-full bg-navy border border-gray-700 text-white p-3 rounded-md focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-all disabled:opacity-50" 
                        />
                    </div>
                    <div className="mb-8">
                        <label className="block text-sm font-semibold text-gray-300 mb-2">Password</label>
                        <input 
                            type="password" 
                            required 
                            disabled={isLoading}
                            onChange={(e) => setFormData({...formData, password: e.target.value})} 
                            className="w-full bg-navy border border-gray-700 text-white p-3 rounded-md focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-all disabled:opacity-50" 
                        />
                    </div>
                    
                    <button 
                        type="submit" 
                        disabled={isLoading} // <-- Disable button while loading
                        className="w-full bg-gradient-to-r from-gold to-yellow-600 text-navy py-4 rounded-md font-bold text-lg shadow-[0_0_15px_rgba(201,158,86,0.3)] hover:shadow-[0_0_25px_rgba(201,158,86,0.6)] hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-70 disabled:hover:translate-y-0 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        {/* Show spinner if loading, otherwise show text */}
                        {isLoading ? (
                            <>
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-navy" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Processing...
                            </>
                        ) : (
                            isLogin ? 'Login' : 'Sign Up'
                        )}
                    </button>
                </form>

                <p className="text-center mt-8 text-sm text-gray-400">
                    {isLogin ? "Don't have an account? " : "Already have an account? "}
                    <button 
                        onClick={() => setSearchParams(isLogin ? { mode: 'register' } : {})} 
                        disabled={isLoading}
                        className="text-gold font-bold hover:text-yellow-500 transition-colors ml-1 disabled:opacity-50"
                    >
                        {isLogin ? 'Sign Up' : 'Login'}
                    </button>
                </p>
            </div>
        </div>
    );
};

export default Auth;