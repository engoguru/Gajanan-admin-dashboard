import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Cookies from 'js-cookie';
import { useAuth } from '../Auth/Auth';
import { Base_url } from '../utils/Base_url';

// Logo from public folder
const logoSrc = '/logo.png';

const AdminLogin = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [formErrors, setFormErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const handleChange = e => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setFormErrors(prev => ({ ...prev, [name]: '' }));
    setApiError('');
  };

  const handleSubmit = async e => {
    e.preventDefault();
    const errors = {};
    if (!formData.email.trim()) errors.email = 'Email is required';
    if (!formData.password) errors.password = 'Password is required';
    if (Object.keys(errors).length) {
      setFormErrors(errors);
      return;
    }

    setLoading(true);
    setApiError('');
    try {
      const loginUrl = `${Base_url}/auth/login`;
      const res = await axios.post(loginUrl, formData, {
        withCredentials: true,
        headers: { 'Content-Type': 'application/json' },
      });

      const { user, token } = res.data;

      Cookies.set('token', token, { expires: 7, secure: true, sameSite: 'strict' });
      Cookies.set('user', JSON.stringify(user), { expires: 7, secure: true, sameSite: 'strict' });

      login({ user, token });

      if (['admin', 'superadmin', 'subadmin'].includes(user.registerAs)) {
        navigate('/admin/dashboard');
      } else {
        navigate('/unauthorized');
      }
    } catch (err) {
      setApiError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-[#f5faff] to-[#dbeafe] flex items-center justify-center">
      <div className="flex w-full max-w-4xl bg-white shadow-2xl rounded-2xl overflow-hidden min-h-[600px]">
        {/* LEFT SIDE: SVG Illustration, Logo, Welcome Text */}
        <div className="hidden md:flex flex-col items-center justify-center bg-gradient-to-b from-[#e6f0fa] to-[#f5faff] w-1/2 px-8 py-12 relative">
          <img src={logoSrc} alt="Logo" className="w-24 h-20 mb-6 object-contain" />
          {/* SVG Illustration */}
          <div className="mb-6">
            <svg
              width="210"
              height="210"
              viewBox="0 0 260 260"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="mx-auto"
            >
              <rect width="260" height="260" rx="48" fill="#e0e8ff" />
              <circle cx="130" cy="90" r="40" fill="#3578e5" />
              <ellipse cx="130" cy="185" rx="60" ry="30" fill="#b6d0fe" />
              <rect x="85" y="135" width="90" height="24" rx="12" fill="#fff" />
              <rect x="95" y="143" width="70" height="8" rx="4" fill="#e0e8ff" />
              {/* Person/lockpad outline */}
              <circle cx="130" cy="90" r="30" fill="#fff" />
              <ellipse cx="130" cy="185" rx="40" ry="20" fill="#fff" />
              <rect x="118" y="75" width="24" height="36" rx="12" fill="#3578e5" />
              <rect x="122" y="97" width="16" height="16" rx="8" fill="#e0e8ff" />
              <rect x="122" y="108" width="16" height="4" rx="2" fill="#e0e8ff" />
              {/* Decorative sparkles */}
              <circle cx="200" cy="80" r="6" fill="#ffc43a" />
              <circle cx="70" cy="60" r="4" fill="#ffd7a1" />
              <circle cx="170" cy="45" r="3" fill="#fff" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-[#0e2848] mb-3 text-center drop-shadow">
            Welcome, Admin!
          </h1>
          <p className="text-base text-gray-700 text-center mb-8">
            Sign in to access your dashboard and manage the system. Only authorized personnel are allowed.
          </p>
          <div className="absolute bottom-4 text-xs text-gray-400 text-center w-full">
            © {new Date().getFullYear()} Gajanan SkillTech Limited. All rights reserved.
          </div>
        </div>
        {/* RIGHT SIDE: Login Form */}
        <div className="w-full md:w-1/2 flex flex-col justify-center px-8 py-12">
          <h2 className="text-2xl font-bold text-[#002244] text-center mb-6 tracking-tight">
            Admin Login
          </h2>
          <form onSubmit={handleSubmit} className="space-y-5">
            {apiError && <p className="text-red-500 text-sm text-center">{apiError}</p>}

            <div>
              <input
                type="text"
                name="email"
                placeholder="Superadmin Email"
                autoComplete="email"
                value={formData.email}
                onChange={handleChange}
                disabled={loading}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-[#3578e5] text-base"
              />
              {formErrors.email && <p className="text-xs text-red-500 mt-1">{formErrors.email}</p>}
            </div>

            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                placeholder="Password"
                autoComplete="current-password"
                value={formData.password}
                onChange={handleChange}
                disabled={loading}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 pr-12 focus:ring-2 focus:ring-[#3578e5] text-base"
              />
              <button
                type="button"
                tabIndex={-1}
                onClick={() => setShowPassword(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#002244]"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
              </button>
              {formErrors.password && <p className="text-xs text-red-500 mt-1">{formErrors.password}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#002244] text-white py-3 rounded-lg text-lg font-semibold hover:bg-[#001B36] transition disabled:opacity-60 shadow-sm"
            >
              {loading ? 'Logging In...' : 'Login'}
            </button>
          </form>

          <p className="text-xs text-gray-400 text-center mt-8">
            This portal is for authorized admin access only.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
