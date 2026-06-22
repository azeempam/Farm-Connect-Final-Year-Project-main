import React, { useState, useEffect } from "react";
import axios from "axios";

const T = {
  bg: "var(--page-bg, #bbeed6ff)",
  card: "var(--card-bg, rgb(88, 209, 233))",
  green: "#22c55e",
  greenDk: "#16a34a",
  text: "var(--text-main, #f1f5f2)",
  low: "var(--text-low, rgba(241, 245, 242, 0.7))",
};

export default function RiceMarketplace() {
  const [orders, setOrders] = useState([]);
  const [mills, setMills] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    millId: "",
    riceType: "white", // white or red
    quantity: "", // kg
    deliveryLocation: "",
    estimatedDelivery: "",
    totalPrice: "",
  });

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const token = localStorage.getItem("token");

  // Sample mills data
  const sampleMills = [
    { id: 1, name: "Colombo Rice Mills", location: "Colombo", pricePerKg: 85 },
    {
      id: 2,
      name: "Galle Premium Rice",
      location: "Galle",
      pricePerKg: 80,
    },
    {
      id: 3,
      name: "Kandy Quality Rice",
      location: "Kandy",
      pricePerKg: 78,
    },
    {
      id: 4,
      name: "Jaffna Fine Rice",
      location: "Jaffna",
      pricePerKg: 82,
    },
  ];

  // Fetch user orders
  useEffect(() => {
    if (token && user.id) {
      fetchOrders();
    }
    setMills(sampleMills);
  }, [token, user.id]);

  const fetchOrders = async () => {
    try {
      const response = await axios.get(
        `http://localhost:8080/api/orders/user/${user.id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setOrders(response.data || []);
    } catch (err) {
      console.error("Error fetching orders:", err);
    }
  };

  const handleMillChange = (e) => {
    const millId = e.target.value;
    const selectedMill = mills.find((m) => m.id === parseInt(millId));
    setForm({ ...form, millId });
  };

  const handleQuantityChange = (e) => {
    const quantity = e.target.value;
    setForm({ ...form, quantity });

    if (form.millId && quantity) {
      const mill = mills.find((m) => m.id === parseInt(form.millId));
      if (mill) {
        const total = parseFloat(quantity) * mill.pricePerKg;
        setForm((prevForm) => ({
          ...prevForm,
          quantity,
          totalPrice: total.toFixed(2),
        }));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.millId || !form.quantity || !form.deliveryLocation) {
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
        "http://localhost:8080/api/order",
        {
          userId: user.id,
          millId: parseInt(form.millId),
          riceType: form.riceType,
          quantity: parseFloat(form.quantity),
          deliveryLocation: form.deliveryLocation,
          estimatedDelivery: form.estimatedDelivery,
          totalPrice: parseFloat(form.totalPrice),
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setSuccess(
        `✅ Order placed successfully! WhatsApp confirmation sent to ${user.phone}`
      );
      setForm({
        millId: "",
        riceType: "white",
        quantity: "",
        deliveryLocation: "",
        estimatedDelivery: "",
        totalPrice: "",
      });
      setShowForm(false);

      setTimeout(() => {
        fetchOrders();
        setSuccess("");
      }, 3000);
    } catch (err) {
      const errorMsg = err?.response?.data?.message || "Order placement failed";
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: T.bg, padding: "40px 20px" }}>
      <div
        style={{
          maxWidth: 1200,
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
              🛒 Rice Marketplace
            </h1>
            <p
              style={{
                color: T.low,
                marginTop: 8,
                fontSize: "1rem",
              }}
            >
              Order premium rice from trusted mills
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
            {showForm ? "Cancel" : "+ Place Order"}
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

        {/* Order Form */}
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
              Place New Order
            </h2>

            <form
              onSubmit={handleSubmit}
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 20,
              }}
            >
              {/* Rice Mill */}
              <FormField label="Select Rice Mill">
                <select
                  value={form.millId}
                  onChange={handleMillChange}
                  required
                  style={inputStyle}
                >
                  <option value="">Choose a mill...</option>
                  {mills.map((mill) => (
                    <option key={mill.id} value={mill.id}>
                      {mill.name} - {mill.location} (LKR {mill.pricePerKg}/kg)
                    </option>
                  ))}
                </select>
              </FormField>

              {/* Rice Type */}
              <FormField label="Rice Type">
                <select
                  value={form.riceType}
                  onChange={(e) =>
                    setForm({ ...form, riceType: e.target.value })
                  }
                  style={inputStyle}
                >
                  <option value="white">White Rice</option>
                  <option value="red">Red Rice</option>
                  <option value="brown">Brown Rice</option>
                </select>
              </FormField>

              {/* Quantity */}
              <FormField label="Quantity (kg)">
                <input
                  type="number"
                  value={form.quantity}
                  onChange={handleQuantityChange}
                  placeholder="e.g., 50"
                  required
                  step="0.01"
                  style={inputStyle}
                />
              </FormField>

              {/* Total Price */}
              <FormField label="Total Price (LKR)">
                <input
                  type="number"
                  value={form.totalPrice}
                  readOnly
                  placeholder="Calculated automatically"
                  style={{ ...inputStyle, background: "rgba(255,255,255,0.02)" }}
                />
              </FormField>

              {/* Delivery Location */}
              <div style={{ gridColumn: "1 / -1" }}>
                <FormField label="Delivery Location">
                  <input
                    type="text"
                    value={form.deliveryLocation}
                    onChange={(e) =>
                      setForm({ ...form, deliveryLocation: e.target.value })
                    }
                    placeholder="Your delivery address"
                    required
                    style={inputStyle}
                  />
                </FormField>
              </div>

              {/* Estimated Delivery */}
              <FormField label="Estimated Delivery Date">
                <input
                  type="date"
                  value={form.estimatedDelivery}
                  onChange={(e) =>
                    setForm({ ...form, estimatedDelivery: e.target.value })
                  }
                  style={inputStyle}
                />
              </FormField>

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
                  {loading ? "Processing..." : "Place Order 🛒"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Your Orders */}
        <div style={{ marginBottom: 40 }}>
          <h2
            style={{
              fontSize: "1.3rem",
              fontWeight: 700,
              color: T.text,
              marginBottom: 20,
            }}
          >
            Your Orders ({orders.length})
          </h2>

          {orders.length === 0 ? (
            <div
              style={{
                background: T.card,
                padding: 40,
                borderRadius: 16,
                textAlign: "center",
              }}
            >
              <div style={{ fontSize: "2rem", marginBottom: 16 }}>🛒</div>
              <p style={{ color: T.low }}>No orders yet. Browse mills above!</p>
            </div>
          ) : (
            <div style={{ display: "grid", gap: 16 }}>
              {orders.map((order) => (
                <div
                  key={order.id}
                  style={{
                    background: T.card,
                    padding: 24,
                    borderRadius: 16,
                    borderLeft: `4px solid ${getStatusColor(order.status)}`,
                  }}
                >
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr 1fr 1fr",
                      gap: 20,
                    }}
                  >
                    <InfoBlock label="Rice Type" value={order.riceType} />
                    <InfoBlock
                      label="Quantity"
                      value={`${order.quantity} kg`}
                    />
                    <InfoBlock
                      label="Total Price"
                      value={`LKR ${order.totalPrice?.toFixed(2)}`}
                    />
                    <InfoBlock
                      label="Status"
                      value={order.status}
                      color={getStatusColor(order.status)}
                    />
                  </div>
                  <div
                    style={{
                      marginTop: 16,
                      paddingTop: 16,
                      borderTop: "1px solid rgba(255,255,255,0.1)",
                    }}
                  >
                    <p style={{ color: T.low, fontSize: "0.9rem", margin: 0 }}>
                      📍 {order.deliveryLocation}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Mills Directory */}
        <div>
          <h2
            style={{
              fontSize: "1.3rem",
              fontWeight: 700,
              color: T.text,
              marginBottom: 20,
            }}
          >
            Available Mills
          </h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: 20,
            }}
          >
            {mills.map((mill) => (
              <div
                key={mill.id}
                style={{
                  background: T.card,
                  padding: 24,
                  borderRadius: 16,
                  border: `2px solid ${T.green}33`,
                }}
              >
                <div style={{ fontSize: "2rem", marginBottom: 12 }}>🏢</div>
                <h3
                  style={{
                    fontSize: "1.1rem",
                    fontWeight: 700,
                    color: T.text,
                    margin: "0 0 8px",
                  }}
                >
                  {mill.name}
                </h3>
                <p
                  style={{
                    color: T.low,
                    fontSize: "0.9rem",
                    margin: "0 0 12px",
                  }}
                >
                  📍 {mill.location}
                </p>
                <div
                  style={{
                    background: "rgba(34,197,94,0.1)",
                    padding: "12px 16px",
                    borderRadius: 8,
                    textAlign: "center",
                  }}
                >
                  <p style={{ color: T.green, fontSize: "1.2rem", margin: 0 }}>
                    LKR {mill.pricePerKg}/kg
                  </p>
                </div>
              </div>
            ))}
          </div>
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
    processing: "#3b82f6",
    shipped: T.green,
    delivered: "#10b981",
    cancelled: "#ef4444",
  };
  return colors[status] || T.green;
}
