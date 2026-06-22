import React, { useState, useEffect } from "react";
import axios from "axios";

const T = {
  bg: "var(--page-bg, #bbeed6ff)",
  card: "var(--card-bg, rgb(14, 165, 196))",
  green: "#22c55e",
  greenDk: "#16a34a",
  text: "var(--text-main, #f1f5f2)",
  low: "var(--text-low, rgba(241, 245, 242, 0.7))",
};

export default function SellingPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    paddyType: "white", // white or red paddy
    quantity: "", // kg
    qualityGrade: "A", // A, B, C
    harvestDate: "",
    location: "",
    expectedPrice: "",
  });

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const token = localStorage.getItem("token");

  // Fetch user selling requests
  useEffect(() => {
    if (token && user.id) {
      fetchRequests();
    }
  }, [token, user.id]);

  const fetchRequests = async () => {
    try {
      const response = await axios.get(
        `http://localhost:8080/api/sell-requests/user/${user.id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setRequests(response.data || []);
    } catch (err) {
      console.error("Error fetching sell requests:", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.quantity || !form.harvestDate || !form.location) {
      setError("Please fill in all required fields.");
      return;
    }

    if (parseFloat(form.quantity) <= 0) {
      setError("Quantity must be greater than 0.");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        "http://localhost:8080/api/sell-request",
        {
          userId: user.id,
          paddyType: form.paddyType,
          quantity: parseFloat(form.quantity),
          qualityGrade: form.qualityGrade,
          harvestDate: form.harvestDate,
          location: form.location,
          expectedPrice: parseFloat(form.expectedPrice) || 0,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setSuccess(
        `✅ Selling request submitted! WhatsApp confirmation sent to ${user.phone}`
      );
      setForm({
        paddyType: "white",
        quantity: "",
        qualityGrade: "A",
        harvestDate: "",
        location: "",
        expectedPrice: "",
      });
      setShowForm(false);

      setTimeout(() => {
        fetchRequests();
        setSuccess("");
      }, 3000);
    } catch (err) {
      const errorMsg = err?.response?.data?.message || "Request failed";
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
              🌾 Sell Paddy
            </h1>
            <p
              style={{
                color: T.low,
                marginTop: 8,
                fontSize: "1rem",
              }}
            >
              Submit your paddy for sale at live market prices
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
            {showForm ? "Cancel" : "+ New Selling Request"}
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

        {/* Selling Form */}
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
              New Selling Request
            </h2>

            <form
              onSubmit={handleSubmit}
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 20,
              }}
            >
              {/* Paddy Type */}
              <FormField label="Paddy Type">
                <select
                  value={form.paddyType}
                  onChange={(e) =>
                    setForm({ ...form, paddyType: e.target.value })
                  }
                  style={inputStyle}
                >
                  <option value="white">White Paddy</option>
                  <option value="red">Red Paddy</option>
                </select>
              </FormField>

              {/* Quantity */}
              <FormField label="Quantity (kg)">
                <input
                  type="number"
                  value={form.quantity}
                  onChange={(e) =>
                    setForm({ ...form, quantity: e.target.value })
                  }
                  placeholder="e.g., 1000"
                  required
                  step="0.01"
                  style={inputStyle}
                />
              </FormField>

              {/* Quality Grade */}
              <FormField label="Quality Grade">
                <select
                  value={form.qualityGrade}
                  onChange={(e) =>
                    setForm({ ...form, qualityGrade: e.target.value })
                  }
                  style={inputStyle}
                >
                  <option value="A">Grade A (Best)</option>
                  <option value="B">Grade B (Good)</option>
                  <option value="C">Grade C (Standard)</option>
                </select>
              </FormField>

              {/* Harvest Date */}
              <FormField label="Harvest Date">
                <input
                  type="date"
                  value={form.harvestDate}
                  onChange={(e) =>
                    setForm({ ...form, harvestDate: e.target.value })
                  }
                  required
                  style={inputStyle}
                />
              </FormField>

              {/* Expected Price */}
              <FormField label="Expected Price (LKR/kg)">
                <input
                  type="number"
                  value={form.expectedPrice}
                  onChange={(e) =>
                    setForm({ ...form, expectedPrice: e.target.value })
                  }
                  placeholder="e.g., 45.00"
                  step="0.01"
                  style={inputStyle}
                />
              </FormField>

              {/* Location - Full Width */}
              <div style={{ gridColumn: "1 / -1" }}>
                <FormField label="Farm Location">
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
                  {loading ? "Submitting..." : "Submit Selling Request 🌾"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Selling Requests List */}
        <div>
          <h2
            style={{
              fontSize: "1.3rem",
              fontWeight: 700,
              color: T.text,
              marginBottom: 20,
            }}
          >
            Your Selling Requests ({requests.length})
          </h2>

          {requests.length === 0 ? (
            <div
              style={{
                background: T.card,
                padding: 40,
                borderRadius: 16,
                textAlign: "center",
              }}
            >
              <div style={{ fontSize: "2rem", marginBottom: 16 }}>🌾</div>
              <p style={{ color: T.low }}>
                No selling requests yet. Create one above!
              </p>
            </div>
          ) : (
            <div style={{ display: "grid", gap: 16 }}>
              {requests.map((request) => (
                <div
                  key={request.id}
                  style={{
                    background: T.card,
                    padding: 24,
                    borderRadius: 16,
                    borderLeft: `4px solid ${getStatusColor(request.status)}`,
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
                      label="Paddy Type"
                      value={
                        request.paddyType === "white"
                          ? "White Paddy"
                          : "Red Paddy"
                      }
                    />
                    <InfoBlock
                      label="Quantity"
                      value={`${request.quantity} kg`}
                    />
                    <InfoBlock label="Grade" value={`Grade ${request.qualityGrade}`} />
                    <InfoBlock
                      label="Status"
                      value={request.status}
                      color={getStatusColor(request.status)}
                    />
                  </div>
                  <div
                    style={{
                      marginTop: 16,
                      paddingTop: 16,
                      borderTop: "1px solid rgba(255,255,255,0.1)",
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 20,
                    }}
                  >
                    <p style={{ color: T.low, fontSize: "0.9rem", margin: 0 }}>
                      📍 {request.location}
                    </p>
                    {request.expectedPrice > 0 && (
                      <p style={{ color: T.low, fontSize: "0.9rem", margin: 0 }}>
                        💰 Expected: LKR {request.expectedPrice.toFixed(2)}/kg
                      </p>
                    )}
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
    approved: T.green,
    completed: "#10b981",
    rejected: "#ef4444",
  };
  return colors[status] || T.green;
}
