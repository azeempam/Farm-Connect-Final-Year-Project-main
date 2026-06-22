/**
 * ═══════════════════════════════════════════════════════════════
 * BOOKING PAGE
 * ═══════════════════════════════════════════════════════════════
 * 
 * Book agricultural machinery (Tractors, Harvesters, etc.)
 */

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Booking.css';

const BookingPage = () => {
  const [bookings, setBookings] = useState([]);
  const [formData, setFormData] = useState({
    machineType: 'Tractor',
    bookingDate: '',
    duration: '',
    location: '',
    cost: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);

  const API_URL = 'http://localhost:8080/api/bookings-agr';
  const token = localStorage.getItem('token');

  // Fetch bookings on mount
  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const response = await axios.get(API_URL, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        setBookings(response.data.bookings || []);
      }
    } catch (err) {
      console.error('Error fetching bookings:', err);
    }
  };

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
      if (!formData.machineType || !formData.bookingDate || !formData.duration || !formData.location || !formData.cost) {
        throw new Error('All fields are required');
      }

      const response = await axios.post(API_URL, {
        machineType: formData.machineType,
        bookingDate: formData.bookingDate,
        duration: parseInt(formData.duration),
        location: formData.location,
        cost: parseFloat(formData.cost)
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setSuccess('✅ Booking confirmed! Check WhatsApp for confirmation message.');
        setFormData({
          machineType: 'Tractor',
          bookingDate: '',
          duration: '',
          location: '',
          cost: ''
        });
        setShowForm(false);
        fetchBookings();
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return '#ff9800';
      case 'confirmed':
        return '#4caf50';
      case 'cancelled':
        return '#f44336';
      case 'completed':
        return '#2196f3';
      default:
        return '#666';
    }
  };

  return (
    <div className="booking-container">
      <div className="booking-header">
        <h1>🚜 Book Agricultural Machinery</h1>
        <p>Book tractors, harvesters, and other agricultural equipment</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <button
        className="toggle-form-btn"
        onClick={() => setShowForm(!showForm)}
      >
        {showForm ? '✖️ Close Form' : '➕ New Booking'}
      </button>

      {showForm && (
        <div className="booking-form-container">
          <h2>Create New Booking</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Machine Type:</label>
                <select
                  name="machineType"
                  value={formData.machineType}
                  onChange={handleChange}
                  disabled={loading}
                >
                  <option>Tractor</option>
                  <option>Harvester</option>
                  <option>Thresher</option>
                  <option>Power Tiller</option>
                  <option>Paddy Dryer</option>
                  <option>Other</option>
                </select>
              </div>

              <div className="form-group">
                <label>Booking Date:</label>
                <input
                  type="date"
                  name="bookingDate"
                  value={formData.bookingDate}
                  onChange={handleChange}
                  disabled={loading}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Duration (Hours):</label>
                <input
                  type="number"
                  name="duration"
                  value={formData.duration}
                  onChange={handleChange}
                  placeholder="8"
                  disabled={loading}
                  min="1"
                />
              </div>

              <div className="form-group">
                <label>Cost (Rs.):</label>
                <input
                  type="number"
                  name="cost"
                  value={formData.cost}
                  onChange={handleChange}
                  placeholder="5000"
                  disabled={loading}
                  min="0"
                  step="100"
                />
              </div>
            </div>

            <div className="form-group full-width">
              <label>Location:</label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="Enter delivery location"
                disabled={loading}
              />
            </div>

            <button type="submit" disabled={loading} className="submit-btn">
              {loading ? '⏳ Booking...' : '✅ Confirm Booking'}
            </button>
          </form>
        </div>
      )}

      <div className="bookings-list">
        <h2>Your Bookings</h2>
        {bookings.length === 0 ? (
          <p className="empty-message">No bookings yet. Create your first booking!</p>
        ) : (
          <div className="bookings-grid">
            {bookings.map(booking => (
              <div key={booking.id} className="booking-card">
                <div className="booking-header-card">
                  <h3>🚜 {booking.machine_type}</h3>
                  <span
                    className="status-badge"
                    style={{ backgroundColor: getStatusColor(booking.status) }}
                  >
                    {booking.status.toUpperCase()}
                  </span>
                </div>

                <div className="booking-info">
                  <p><strong>📅 Date:</strong> {new Date(booking.booking_date).toLocaleDateString()}</p>
                  <p><strong>⏱️ Duration:</strong> {booking.duration} hours</p>
                  <p><strong>📍 Location:</strong> {booking.location}</p>
                  <p><strong>💰 Cost:</strong> Rs. {parseFloat(booking.cost).toFixed(2)}</p>
                  <p><strong>🔔 Booked on:</strong> {new Date(booking.created_at).toLocaleDateString()}</p>
                </div>

                <div className="booking-actions">
                  <button className="action-btn cancel-btn">Cancel Booking</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingPage;
