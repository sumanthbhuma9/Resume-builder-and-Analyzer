import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Lock, ArrowLeft } from 'lucide-react';
import { API_BASE_URL } from '../context/AuthContext';

const ResetPassword = () => {
    const { token } = useParams();
    const navigate = useNavigate();
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');

        if (newPassword !== confirmPassword) {
            return setError('Passwords do not match');
        }

        setLoading(true);
        try {
            const res = await fetch(`${API_BASE_URL}/api/users/reset-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token, newPassword })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Failed to reset password');

            setMessage(data.message);
            setTimeout(() => {
                navigate('/login');
            }, 2000);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className='flex items-center justify-center min-h-screen bg-gray-50 px-4'>
            <form onSubmit={handleSubmit} className="w-full sm:w-87.5 text-center bg-white/80 backdrop-blur border border-gray-200 shadow-xl rounded-2xl px-8 py-8">
                <h1 className="text-gray-900 text-2xl font-medium">Reset Password</h1>
                <p className="text-gray-500 text-sm mt-2">Enter your new password below</p>

                {error && (
                    <div className="mt-4 p-3 bg-red-100 border border-red-300 text-red-700 text-xs rounded-lg text-left">
                        {error}
                    </div>
                )}

                {message && (
                    <div className="mt-4 p-3 bg-green-100 border border-green-300 text-green-700 text-xs rounded-lg text-left">
                        {message}
                    </div>
                )}

                <div className="flex items-center mt-6 w-full bg-gray-50 border border-gray-300 focus-within:border-green-500 h-12 rounded-full overflow-hidden pl-5 gap-2 transition-all">
                    <Lock size={16} className="text-gray-400" />
                    <input
                        type="password"
                        placeholder="New Password"
                        className="w-full bg-transparent border-none outline-none text-sm"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                    />
                </div>

                <div className="flex items-center mt-4 w-full bg-gray-50 border border-gray-300 focus-within:border-green-500 h-12 rounded-full overflow-hidden pl-5 gap-2 transition-all">
                    <Lock size={16} className="text-gray-400" />
                    <input
                        type="password"
                        placeholder="Confirm New Password"
                        className="w-full bg-transparent border-none outline-none text-sm"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="mt-6 w-full h-11 rounded-full text-white bg-green-600 hover:bg-green-500 transition disabled:opacity-50 font-medium"
                >
                    {loading ? "Resetting..." : "Reset Password"}
                </button>

                <div className="mt-4">
                    <Link to="/login" className="inline-flex items-center text-gray-500 text-sm hover:text-gray-700">
                        <ArrowLeft size={14} className="mr-1" /> Back to Login
                    </Link>
                </div>
            </form>
        </div>
    );
};

export default ResetPassword;
