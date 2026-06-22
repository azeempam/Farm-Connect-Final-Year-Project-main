/**
 * ═══════════════════════════════════════════════════════════════
 * REGISTER PAGE
 * ═══════════════════════════════════════════════════════════════
 * 
 * User registration form
 * Collects: username, phone (Sri Lankan format), password
 */

import React, { useState } from 'react';
import axios from 'axios';
import './Auth.css';

const Register = ({ onSuccess }) => {
  const [formData, setFormData] = useState({
    username: '',
    phone: '',
    password: '',
    confirmPassword: ''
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
      // Validation
      if (!formData.username || !formData.phone || !formData.password) {
        throw new Error('All fields are required');
      }

      if (formData.password !== formData.confirmPassword) {
        throw new Error('Passwords do not match');
      }

      // Phone number validation
      const phoneRegex = /^94\d{9}$/;
      if (!phoneRegex.test(formData.phone)) {
        throw new Error('Invalid phone format. Use: 94XXXXXXXXX');
      }

      // API Call
      const response = await axios.post(`${API_URL}/register`, {
        username: formData.username,
        phone: formData.phone,
        password: formData.password,
        confirmPassword: formData.confirmPassword
      });

      if (response.data.success) {
        setSuccess('✅ Registration successful! You will receive a WhatsApp message.');
        setFormData({
          username: '',
          phone: '',
          password: '',
          confirmPassword: ''
        });
        
        setTimeout(() => {
          if (onSuccess) onSuccess(response.data.user);
        }, 1500);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h2>🌾 FarmConnect - Register</h2>
        <p className="subtitle">Join our agricultural community</p>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Username:</label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="Enter your username"
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label>Phone Number (Sri Lankan):</label>
            <input
              type="text"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="94XXXXXXXXX"
              disabled={loading}
              maxLength="11"
            />
            <small>Format: 94 followed by 9 digits</small>
          </div>

          <div className="form-group">
            <label>Password:</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter password"
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label>Confirm Password:</label>
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm password"
              disabled={loading}
            />
          </div>

          <button type="submit" disabled={loading} className="submit-btn">
            {loading ? '⏳ Registering...' : '✅ Register'}
          </button>
        </form>

        <p className="toggle-auth">
          Already have an account? <a href="/login">Login here</a>
        </p>
      </div>
    </div>
  );
};

export default Register;
