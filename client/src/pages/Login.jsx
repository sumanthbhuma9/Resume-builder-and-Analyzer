import { Lock, Mail, User2Icon, ArrowLeft, KeyRound, CheckCircle2 } from 'lucide-react'
import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth, API_BASE_URL } from '../context/AuthContext'

const Login = () => {
  const query = new URLSearchParams(window.location.search)
  const urlState = query.get('state')
  const [state, setState] = useState(urlState || "login") // "login", "Sign up", "forgot", "reset"

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    otpCode: '',
    newPassword: ''
  })
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const { login, register } = useAuth()
  const navigate = useNavigate()

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')
    setLoading(true)

    try {
      if (state === "forgot") {
        // Step 1: Send 6-digit code
        const res = await fetch(`${API_BASE_URL}/api/users/forgot-password`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: formData.email })
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.message || 'Failed to send verification code')
        setMessage('6-digit verification code sent to your email!')
        setState('reset') // Move to enter code & new password step
      } else if (state === "reset") {
        // Step 2: Verify code & update password
        const res = await fetch(`${API_BASE_URL}/api/users/reset-password`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code: formData.otpCode, newPassword: formData.newPassword })
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.message || 'Invalid or expired code')
        setMessage('Password updated successfully! You can now login.')
        setTimeout(() => {
          setState('login')
          setMessage('')
        }, 2500)
      } else if (state === "login") {
        await login(formData.email, formData.password)
        navigate('/')
      } else {
        await register(formData.name, formData.email, formData.password)
        navigate('/')
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const isSignUp = state === "register" || state === "Sign up";

  return (
    <div className='flex items-center justify-center min-h-screen bg-gray-50 px-4'>
      <form onSubmit={handleSubmit} className="w-full sm:w-96 text-center bg-white/90 backdrop-blur border border-gray-200 shadow-xl rounded-2xl px-8 py-8">
        <h1 className="text-gray-900 text-3xl font-bold">
          {state === "login" ? "Login" : state === "forgot" ? "Forgot Password" : state === "reset" ? "Reset Password" : "Sign Up"}
        </h1>

        <p className="text-gray-500 text-xs mt-2">
          {state === "forgot" ? "Enter your email to receive a 6-digit code"
            : state === "reset" ? "Enter the 6-digit code sent to your email"
            : `Please ${isSignUp ? 'Sign Up' : 'Login'} to continue`}
        </p>

        {error && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl text-left font-medium">
            {error}
          </div>
        )}

        {message && (
          <div className="mt-4 p-3 bg-green-50 border border-green-200 text-green-700 text-xs rounded-xl text-left font-medium flex items-center gap-2">
            <CheckCircle2 size={16} className="shrink-0 text-green-600" />
            <span>{message}</span>
          </div>
        )}

        {/* Sign Up Name Field */}
        {isSignUp && (
          <div className="flex items-center mt-6 w-full bg-gray-50 border border-gray-300 focus-within:border-green-500 h-12 rounded-full overflow-hidden pl-5 gap-2 transition-all">
            <User2Icon size={16} className="text-gray-400" />
            <input type="text" name="name" placeholder="Full Name" className="w-full bg-transparent border-none outline-none focus:ring-0 text-sm" value={formData.name} onChange={handleChange} required />
          </div>
        )}

        {/* Email Field (for Login, Sign up, Forgot) */}
        {state !== "reset" && (
          <div className="flex items-center w-full mt-4 bg-gray-50 border border-gray-300 focus-within:border-green-500 h-12 rounded-full overflow-hidden pl-5 gap-2 transition-all">
            <Mail size={16} className="text-gray-400" />
            <input type="email" name="email" placeholder="Email Address" className="w-full bg-transparent border-none outline-none focus:ring-0 text-sm" value={formData.email} onChange={handleChange} required />
          </div>
        )}

        {/* Password Field for Login & Sign up */}
        {(state === "login" || isSignUp) && (
          <div className="flex items-center mt-4 w-full bg-gray-50 border border-gray-300 focus-within:border-green-500 h-12 rounded-full overflow-hidden pl-5 gap-2 transition-all">
            <Lock size={16} className="text-gray-400" />
            <input type="password" name="password" placeholder="Password" className="w-full bg-transparent border-none outline-none focus:ring-0 text-sm" value={formData.password} onChange={handleChange} required />
          </div>
        )}

        {/* 6-Digit Code & New Password Fields for Reset Step */}
        {state === "reset" && (
          <>
            <div className="flex items-center mt-6 w-full bg-gray-50 border border-gray-300 focus-within:border-green-500 h-12 rounded-full overflow-hidden pl-5 gap-2 transition-all">
              <KeyRound size={16} className="text-gray-400" />
              <input
                type="text"
                name="otpCode"
                maxLength={6}
                placeholder="6-Digit Verification Code"
                className="w-full bg-transparent border-none outline-none focus:ring-0 text-sm"
                value={formData.otpCode}
                onChange={handleChange}
                required
              />
            </div>

            <div className="flex items-center mt-4 w-full bg-gray-50 border border-gray-300 focus-within:border-green-500 h-12 rounded-full overflow-hidden pl-5 gap-2 transition-all">
              <Lock size={16} className="text-gray-400" />
              <input
                type="password"
                name="newPassword"
                placeholder="Enter New Password"
                className="w-full bg-transparent border-none outline-none focus:ring-0 text-sm"
                value={formData.newPassword}
                onChange={handleChange}
                required
              />
            </div>
          </>
        )}

        {state === "login" && (
          <div className="mt-4 text-left">
            <button type="button" onClick={() => { setState("forgot"); setError(''); setMessage(''); }} className="text-sm text-green-600 hover:underline font-medium">
              Forgot password?
            </button>
          </div>
        )}

        <button type="submit" disabled={loading} className="mt-6 w-full h-11 rounded-full text-white bg-green-600 hover:bg-green-500 transition disabled:opacity-50 font-semibold shadow-md cursor-pointer">
          {loading ? "Processing..."
            : state === "login" ? "Login"
            : state === "forgot" ? "Get 6-Digit Code"
            : state === "reset" ? "Update Password"
            : "Sign Up"}
        </button>

        {(state === "forgot" || state === "reset") ? (
          <button type="button" onClick={() => { setState("login"); setError(''); setMessage(''); }} className="inline-flex items-center justify-center text-gray-500 text-sm mt-4 hover:text-gray-700 cursor-pointer font-medium">
            <ArrowLeft size={14} className="mr-1" /> Back to Login
          </button>
        ) : (
          <p onClick={() => { setState(prev => prev === "login" ? "Sign up" : "login"); setError(''); setMessage(''); }} className="text-gray-500 text-sm mt-4 mb-2 cursor-pointer">
            {state === "login" ? "Don't have an account?" : "Already have an account?"}
            <span className="text-green-600 hover:underline ml-1 font-semibold">click here</span>
          </p>
        )}
      </form>
    </div>
  )
}

export default Login