import { useState, useContext } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const Auth = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const isLogin = searchParams.get('mode') !== 'register';
    const [formData, setFormData] = useState({ name: '', email: '', password: '' });
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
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
                            <input type="text" required onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full bg-navy border border-gray-700 text-white p-3 rounded-md focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-all" />
                        </div>
                    )}
                    <div className="mb-5">
                        <label className="block text-sm font-semibold text-gray-300 mb-2">Email Address</label>
                        <input type="email" required onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full bg-navy border border-gray-700 text-white p-3 rounded-md focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-all" />
                    </div>
                    <div className="mb-8">
                        <label className="block text-sm font-semibold text-gray-300 mb-2">Password</label>
                        <input type="password" required onChange={(e) => setFormData({...formData, password: e.target.value})} className="w-full bg-navy border border-gray-700 text-white p-3 rounded-md focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-all" />
                    </div>
                    <button type="submit" className="w-full bg-gradient-to-r from-gold to-yellow-600 text-navy py-4 rounded-md font-bold text-lg shadow-[0_0_15px_rgba(201,158,86,0.3)] hover:shadow-[0_0_25px_rgba(201,158,86,0.6)] hover:-translate-y-0.5 transition-all duration-300">
                        {isLogin ? 'Login' : 'Sign Up'}
                    </button>
                </form>

                <p className="text-center mt-8 text-sm text-gray-400">
                    {isLogin ? "Don't have an account? " : "Already have an account? "}
                    <button onClick={() => setSearchParams(isLogin ? { mode: 'register' } : {})} className="text-gold font-bold hover:text-yellow-500 transition-colors ml-1">
                        {isLogin ? 'Sign Up' : 'Login'}
                    </button>
                </p>
            </div>
        </div>
    );
};

export default Auth;