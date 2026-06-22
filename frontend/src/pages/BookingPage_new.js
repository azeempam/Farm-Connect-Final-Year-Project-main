import React, { useState, useEffect } from "react";
import axios from "axios";

const T = {
  bg: "var(--page-bg, #bbeed6ff)",
  card: "var(--card-bg, #055161ff)",
  green: "#22c55e",
  greenDk: "#16a34a",
  text: "var(--text-main, #f1f5f2)",
  low: "var(--text-low, rgba(241, 245, 242, 0.7))",
};

export default function BookingPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    machineType: "tractor", // tractor or harvester
    bookingDate: "",
    duration: "3", // hours
    location: "",
    cost: "",
  });

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const token = localStorage.getItem("token");

  // Fetch user bookings
  useEffect(() => {
    if (token && user.id) {
      fetchBookings();
    }
  }, [token, user.id]);

  const fetchBookings = async () => {
    try {
      const response = await axios.get(
        `http://localhost:8080/api/bookings/user/${user.id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setBookings(response.data || []);
    } catch (err) {
      console.error("Error fetching bookings:", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.machineType || !form.bookingDate || !form.location) {
      setError("Please fill in all required fields.");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        "http://localhost:8080/api/bookings",
        {
          userId: user.id,
          machineType: form.machineType,
          bookingDate: form.bookingDate,
          duration: parseInt(form.duration),
          location: form.location,
          cost: parseFloat(form.cost) || 0,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setSuccess(
        `✅ Booking confirmed! WhatsApp confirmation sent to ${user.phone}`
      );
      setForm({
        machineType: "tractor",
        bookingDate: "",
        duration: "3",
        location: "",
        cost: "",
      });
      setShowForm(false);

      setTimeout(() => {
        fetchBookings();
        setSuccess("");
      }, 3000);
    } catch (err) {
      const errorMsg = err?.response?.data?.message || "Booking failed";
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: T.bg, padding: "40px 20px" }}>
      <div
        style={{
          maxWidth: 1000,
          margin: "0 auto",
          fontFamily: "'Inter',sans-serif",
        }}
      >
        {/* Header */}
        <div
          style={{
            marginBottom: 40,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <h1
              style={{
                fontSize: "2.5rem",
                fontWeight: 900,
                color: T.text,
                margin: 0,
              }}
            >
              🚜 Book Equipment
            </h1>
            <p
              style={{
                color: T.low,
                marginTop: 8,
                fontSize: "1rem",
              }}
            >
              Book tractors and harvesters for your farm
            </p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            style={{
              background: T.green,
              color: "#000",
              border: "none",
              borderRadius: 12,
              padding: "12px 24px",
              fontWeight: 700,
              cursor: "pointer",
              fontSize: "0.95rem",
            }}
          >
            {showForm ? "Cancel" : "+ New Booking"}
          </button>
        </div>

        {/* Alerts */}
        {error && (
          <div
            style={{
              background: "rgba(239,68,68,0.1)",
              border: "1px solid rgba(239,68,68,0.3)",
              color: "#f87171",
              padding: "16px 20px",
              borderRadius: 12,
              marginBottom: 20,
            }}
          >
            ⚠️ {error}
          </div>
        )}
        {success && (
          <div
            style={{
              background: "rgba(34,197,94,0.1)",
              border: "1px solid rgba(34,197,94,0.3)",
              color: "#86efac",
              padding: "16px 20px",
              borderRadius: 12,
              marginBottom: 20,
            }}
          >
            {success}
          </div>
        )}

        {/* Booking Form */}
        {showForm && (
          <div
            style={{
              background: T.card,
              padding: 30,
              borderRadius: 16,
              marginBottom: 40,
            }}
          >
            <h2
              style={{
                fontSize: "1.3rem",
                fontWeight: 700,
                color: T.text,
                marginBottom: 20,
              }}
            >
              New Booking Request
            </h2>

            <form
              onSubmit={handleSubmit}
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 20,
              }}
            >
              {/* Machine Type */}
              <FormField label="Machine Type">
                <select
                  value={form.machineType}
                  onChange={(e) =>
                    setForm({ ...form, machineType: e.target.value })
                  }
                  style={inputStyle}
                >
                  <option value="tractor">🚜 Tractor</option>
                  <option value="harvester">🚜 Harvester</option>
                </select>
              </FormField>

              {/* Booking Date */}
              <FormField label="Booking Date">
                <input
                  type="date"
                  value={form.bookingDate}
                  onChange={(e) =>
                    setForm({ ...form, bookingDate: e.target.value })
                  }
                  required
                  style={inputStyle}
                />
              </FormField>

              {/* Duration */}
              <FormField label="Duration (Hours)">
                <input
                  type="number"
                  value={form.duration}
                  onChange={(e) =>
                    setForm({ ...form, duration: e.target.value })
                  }
                  min="1"
                  style={inputStyle}
                />
              </FormField>

              {/* Cost */}
              <FormField label="Estimated Cost (LKR)">
                <input
                  type="number"
                  value={form.cost}
                  onChange={(e) =>
                    setForm({ ...form, cost: e.target.value })
                  }
                  placeholder="0.00"
                  step="0.01"
                  style={inputStyle}
                />
              </FormField>

              {/* Location - Full Width */}
              <div style={{ gridColumn: "1 / -1" }}>
                <FormField label="Location">
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) =>
                      setForm({ ...form, location: e.target.value })
                    }
                    placeholder="Your farm location"
                    required
                    style={inputStyle}
                  />
                </FormField>
              </div>

              {/* Submit Button - Full Width */}
              <div style={{ gridColumn: "1 / -1" }}>
                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    background: loading
                      ? "#666"
                      : `linear-gradient(135deg, ${T.greenDk}, ${T.green})`,
                    color: "#fff",
                    border: "none",
                    borderRadius: 12,
                    padding: "14px 24px",
                    fontSize: "1rem",
                    fontWeight: 700,
                    cursor: loading ? "not-allowed" : "pointer",
                    width: "100%",
                  }}
                >
                  {loading ? "Processing..." : "Request Booking 🚜"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Bookings List */}
        <div>
          <h2
            style={{
              fontSize: "1.3rem",
              fontWeight: 700,
              color: T.text,
              marginBottom: 20,
            }}
          >
            Your Bookings ({bookings.length})
          </h2>

          {bookings.length === 0 ? (
            <div
              style={{
                background: T.card,
                padding: 40,
                borderRadius: 16,
                textAlign: "center",
              }}
            >
              <div style={{ fontSize: "2rem", marginBottom: 16 }}>🚜</div>
              <p style={{ color: T.low }}>No bookings yet. Create one above!</p>
            </div>
          ) : (
            <div style={{ display: "grid", gap: 16 }}>
              {bookings.map((booking) => (
                <div
                  key={booking.id}
                  style={{
                    background: T.card,
                    padding: 24,
                    borderRadius: 16,
                    borderLeft: `4px solid ${getStatusColor(booking.status)}`,
                  }}
                >
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr 1fr 1fr",
                      gap: 20,
                    }}
                  >
                    <InfoBlock
                      label="Machine"
                      value={
                        booking.machineType === "tractor"
                          ? "🚜 Tractor"
                          : "🚜 Harvester"
                      }
                    />
                    <InfoBlock
                      label="Date"
                      value={new Date(booking.bookingDate).toLocaleDateString()}
                    />
                    <InfoBlock label="Duration" value={`${booking.duration}h`} />
                    <InfoBlock
                      label="Status"
                      value={booking.status}
                      color={getStatusColor(booking.status)}
                    />
                  </div>
                  <div style={{ marginTop: 16, paddingTop: 16, borderTop: "1px solid rgba(255,255,255,0.1)" }}>
                    <p style={{ color: T.low, fontSize: "0.9rem", margin: 0 }}>
                      📍 {booking.location}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FormField({ label, children }) {
  return (
    <div>
      <label
        style={{
          display: "block",
          fontSize: "0.85rem",
          fontWeight: 700,
          color: T.text,
          marginBottom: 8,
          textTransform: "uppercase",
        }}
      >
        {label}
      </label>
      {children}
    </div>
  );
}

function InfoBlock({ label, value, color }) {
  return (
    <div>
      <p
        style={{
          fontSize: "0.75rem",
          color: T.low,
          textTransform: "uppercase",
          margin: "0 0 6px",
        }}
      >
        {label}
      </p>
      <p
        style={{
          fontSize: "1rem",
          fontWeight: 700,
          color: color || T.text,
          margin: 0,
        }}
      >
        {value}
      </p>
    </div>
  );
}

const inputStyle = {
  width: "100%",
  padding: "10px 12px",
  background: "rgba(255,255,255,0.05)",
  border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: 8,
  color: T.text,
  fontSize: "0.95rem",
  fontFamily: "inherit",
  outline: "none",
};

function getStatusColor(status) {
  const colors = {
    pending: "#f59e0b",
    confirmed: T.green,
    completed: "#10b981",
    cancelled: "#ef4444",
  };
  return colors[status] || T.green;
}
