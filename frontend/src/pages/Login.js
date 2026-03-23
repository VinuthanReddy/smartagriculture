import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../services/AuthContext';
import './Auth.css';

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back! 🌾');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-hero">
          <div className="hero-icon">🌾</div>
          <h1>SmartAgri</h1>
          <p>Empowering farmers with real-time insights, disease detection, weather guidance, and market transparency.</p>
          <div className="hero-features">
            <div className="feature-item">🦠 Crop Disease Detection</div>
            <div className="feature-item">🌤️ Weather Insights</div>
            <div className="feature-item">🧪 Soil Health Analysis</div>
            <div className="feature-item">💹 Live Market Prices</div>
            <div className="feature-item">💧 Smart Irrigation</div>
            <div className="feature-item">👨‍💼 Expert Consultation</div>
          </div>
        </div>
      </div>
      <div className="auth-right">
        <div className="auth-card">
          <h2>Welcome Back</h2>
          <p className="auth-subtitle">Sign in to your farmer account</p>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email Address</label>
              <input className="form-control" type="email" name="email"
                value={form.email} onChange={handleChange} placeholder="Enter your email" required />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input className="form-control" type="password" name="password"
                value={form.password} onChange={handleChange} placeholder="Enter your password" required />
            </div>
            <button className="btn btn-primary auth-btn" type="submit" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In 🌾'}
            </button>
          </form>
          <p className="auth-link">Don't have an account? <Link to="/register">Register here</Link></p>
        </div>
      </div>
    </div>
  );
};

export default Login;
