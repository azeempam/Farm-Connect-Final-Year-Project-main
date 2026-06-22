/**
 * ═══════════════════════════════════════════════════════════════
 * LOGIN PAGE
 * ═══════════════════════════════════════════════════════════════
 * 
 * User login form
 * Returns JWT token for authenticated requests
 */

import React, { useState } from 'react';
import axios from 'axios';
import './Auth.css';

const Login = ({ onSuccess }) => {
  const [formData, setFormData] = useState({
    phone: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const API_URL = 'http://localhost:8080/api/auth';

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      if (!formData.phone || !formData.password) {
        throw new Error('Phone and password are required');
      }

      const response = await axios.post(`${API_URL}/login`, {
        phone: formData.phone,
        password: formData.password
      });

      if (response.data.success) {
        setSuccess('✅ Login successful! Redirecting...');
        
        // Save token to localStorage
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        
        setFormData({
          phone: '',
          password: ''
        });

        setTimeout(() => {
          if (onSuccess) onSuccess(response.data);
        }, 1000);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h2>🌾 FarmConnect - Login</h2>
        <p className="subtitle">Welcome back, farmer!</p>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Phone Number:</label>
            <input
              type="text"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="94XXXXXXXXX"
              disabled={loading}
              maxLength="11"
            />
          </div>

          <div className="form-group">
            <label>Password:</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              disabled={loading}
            />
          </div>

          <button type="submit" disabled={loading} className="submit-btn">
            {loading ? '⏳ Logging in...' : '✅ Login'}
          </button>
        </form>

        <p className="toggle-auth">
          Don't have an account? <a href="/register">Register here</a>
        </p>
      </div>
    </div>
  );
};

export default Login;
