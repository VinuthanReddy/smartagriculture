import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../services/AuthContext';
import './Auth.css';

const Register = () => {
  const [form, setForm] = useState({
    name: '', email: '', password: '', phone: '',
    village: '', district: '', state: '', landAreaAcres: ''
  });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register({ ...form, landAreaAcres: parseFloat(form.landAreaAcres) });
      toast.success('Registration successful! Welcome to SmartAgri 🌾');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed');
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
          <p>Join thousands of farmers using technology to grow smarter and earn better.</p>
          <div className="hero-features">
            <div className="feature-item">✅ Free to join</div>
            <div className="feature-item">✅ Real-time alerts</div>
            <div className="feature-item">✅ Expert guidance</div>
            <div className="feature-item">✅ Market insights</div>
          </div>
        </div>
      </div>
      <div className="auth-right">
        <div className="auth-card">
          <h2>Create Account</h2>
          <p className="auth-subtitle">Register as a farmer</p>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Full Name</label>
                <input className="form-control" name="name" value={form.name}
                  onChange={handleChange} placeholder="Your name" required />
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input className="form-control" name="phone" value={form.phone}
                  onChange={handleChange} placeholder="Mobile number" required />
              </div>
            </div>
            <div className="form-group">
              <label>Email</label>
              <input className="form-control" type="email" name="email" value={form.email}
                onChange={handleChange} placeholder="Email address" required />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input className="form-control" type="password" name="password" value={form.password}
                onChange={handleChange} placeholder="Create password" required />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Village</label>
                <input className="form-control" name="village" value={form.village}
                  onChange={handleChange} placeholder="Village name" required />
              </div>
              <div className="form-group">
                <label>District</label>
                <input className="form-control" name="district" value={form.district}
                  onChange={handleChange} placeholder="District" required />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>State</label>
                <input className="form-control" name="state" value={form.state}
                  onChange={handleChange} placeholder="State" required />
              </div>
              <div className="form-group">
                <label>Land Area (Acres)</label>
                <input className="form-control" type="number" name="landAreaAcres" value={form.landAreaAcres}
                  onChange={handleChange} placeholder="0.0" step="0.1" required />
              </div>
            </div>
            <button className="btn btn-primary auth-btn" type="submit" disabled={loading}>
              {loading ? 'Registering...' : 'Register 🌾'}
            </button>
          </form>
          <p className="auth-link">Already have an account? <Link to="/login">Sign in</Link></p>
        </div>
      </div>
    </div>
  );
};

export default Register;
