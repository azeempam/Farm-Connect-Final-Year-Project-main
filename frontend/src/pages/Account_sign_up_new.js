import React, { useState } from "react";
import axios from "axios";

const T = {
  bg: "var(--page-bg, #bbeed6ff)",
  card: "var(--card-bg, #055161ff)",
  border: "var(--border-color, #1a3828)",
  green: "#22c55e",
  greenDk: "#16a34a",
  gold: "#eab308",
  text: "var(--text-main, #f1f5f2)",
  mid: "var(--text-mid, rgba(241, 245, 242, 1))",
  low: "var(--text-low, rgba(241, 245, 242, 1))",
};

const IMGS = [
  "https://tse3.mm.bing.net/th/id/OIP.FWboXXsG8_Q2pIxpCWaYNwHaEL?rs=1&pid=ImgDetMain&o=7&rm=3",
  "https://thumbs.dreamstime.com/b/improve-agriculture-efficiency-smart-farming-autonomous-tractors-precision-field-work-aig-m-autonomous-tractor-333383885.jpg",
  "https://th.bing.com/th/id/R.2e3f4fb766f49b9993676b2f084dd569?rik=JcAXvc60fahlCg&pid=ImgRaw&r=0",
];

const INP = {
  width: "100%",
  padding: "12px 14px",
  boxSizing: "border-box",
  background: "rgba(255,255,255,0.06)",
  border: "1.5px solid rgba(255,255,255,0.12)",
  borderRadius: 10,
  fontSize: "0.87rem",
  color: T.text,
  outline: "none",
  fontFamily: "inherit",
};

export default function FarmerSignUp({ setCurrentPage }) {
  const [form, setForm] = useState({
    username: "",
    phone: "", // Sri Lankan format: 94XXXXXXXXX
    password: "",
    confirmPassword: "",
  });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [si, setSi] = useState(0);
  const [fade, setFade] = useState(true);

  React.useEffect(() => {
    const t = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setSi((i) => (i + 1) % IMGS.length);
        setFade(true);
      }, 300);
    }, 4500);
    return () => clearInterval(t);
  }, []);

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const validatePhone = (phone) => {
    // Sri Lankan format: 94XXXXXXXXX (11 digits starting with 94)
    const phoneRegex = /^94\d{9}$/;
    return phoneRegex.test(phone.replace(/\D/g, ""));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Validation
    if (!form.username.trim()) {
      setError("Username is required.");
      return;
    }
    if (!form.phone.trim()) {
      setError("Phone number is required.");
      return;
    }
    if (!validatePhone(form.phone)) {
      setError("Phone must be in format 94XXXXXXXXX (Sri Lankan).");
      return;
    }
    if (!form.password) {
      setError("Password is required.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        "http://localhost:8080/api/auth/register",
        {
          username: form.username,
          phone: form.phone.replace(/\D/g, ""), // Send only digits
          password: form.password,
        },
        { headers: { "Content-Type": "application/json" } }
      );

      setSuccess(
        response.data.message ||
          "Account created successfully! ✅ WhatsApp welcome message sent. Redirecting to login..."
      );
      setTimeout(() => {
        setCurrentPage("Sign In");
      }, 2000);
    } catch (err) {
      const errorMsg =
        err?.response?.data?.message ||
        err?.message ||
        "Registration failed. Please try again.";
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "calc(100vh - 70px)",
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        fontFamily: "'Inter',sans-serif",
        background: T.bg,
      }}
    >
      {/* ── LEFT: IMAGE SLIDESHOW ── */}
      <div style={{ position: "relative", overflow: "hidden", minHeight: 600 }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            transition: "opacity 0.32s",
            opacity: fade ? 1 : 0,
          }}
        >
          <img
            src={IMGS[si]}
            alt="Farm"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center",
              display: "block",
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(135deg, rgba(7,24,16,0.78) 0%, rgba(7,24,16,0.42) 60%, rgba(7,24,16,0.18) 100%)",
            }}
          />
        </div>

        {/* Thumbnail strip */}
        <div
          style={{
            position: "absolute",
            right: 14,
            top: "50%",
            transform: "translateY(-50%)",
            zIndex: 10,
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          {IMGS.map((img, i) => (
            <button
              key={i}
              onClick={() => {
                setFade(false);
                setTimeout(() => {
                  setSi(i);
                  setFade(true);
                }, 300);
              }}
              style={{
                width: 72,
                height: 48,
                padding: 0,
                border: "none",
                borderRadius: 8,
                overflow: "hidden",
                cursor: "pointer",
                outline:
                  i === si
                    ? `2.5px solid ${T.green}`
                    : `1.5px solid rgba(255,255,255,0.2)`,
                outlineOffset: 2,
                opacity: i === si ? 1 : 0.5,
                transition: "all 0.25s",
                boxShadow:
                  i === si ? `0 0 14px ${T.green}55` : "none",
              }}
            >
              <img
                src={img}
                alt=""
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  display: "block",
                }}
              />
            </button>
          ))}
        </div>

        {/* Dots */}
        <div
          style={{
            position: "absolute",
            bottom: 24,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 10,
            display: "flex",
            gap: 7,
          }}
        >
          {IMGS.map((_, i) => (
            <button
              key={i}
              onClick={() => {
                setFade(false);
                setTimeout(() => {
                  setSi(i);
                  setFade(true);
                }, 300);
              }}
              style={{
                width: i === si ? 22 : 7,
                height: 7,
                borderRadius: 99,
                border: "none",
                cursor: "pointer",
                padding: 0,
                background:
                  i === si ? T.green : "rgba(255,255,255,0.3)",
                transition: "all 0.3s",
              }}
            />
          ))}
        </div>

        <div
          style={{
            position: "relative",
            zIndex: 5,
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "48px 44px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 10,
                background: `${T.green}22`,
                border: `1px solid ${T.green}44`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "1.1rem",
              }}
            >
              🌿
            </div>
            <span
              style={{
                fontWeight: 800,
                fontSize: "1.05rem",
                color: T.text,
                fontFamily: "Georgia,serif",
              }}
            >
              FarmConnect
            </span>
          </div>

          <div>
            <div
              style={{
                fontSize: "0.66rem",
                color: T.green,
                letterSpacing: "0.2em",
                textTransform: "uppercase",
                marginBottom: 14,
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <div
                style={{ width: 24, height: 1.5, background: T.green }}
              />
              Join the Platform
            </div>
            <h2
              style={{
                fontFamily: "Georgia,serif",
                fontSize: "clamp(1.8rem,4vw,2.8rem)",
                fontWeight: 900,
                color: T.text,
                lineHeight: 1.08,
                margin: "0 0 16px",
                letterSpacing: "-1px",
              }}
            >
              Start Your<br />
              <span style={{ color: T.green }}>Journey</span>
            </h2>
            <p
              style={{
                color: "rgba(27, 218, 247, 1)",
                fontSize: "0.87rem",
                lineHeight: 1.75,
                marginBottom: 28,
                maxWidth: 300,
              }}
            >
              Join 200+ farmers already using FarmConnect to grow smarter and earn more.
            </p>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 10,
              }}
            >
              {[
                { i: "🚜", t: "Book Equipment", d: "Tractors & harvesters" },
                { i: "🌾", t: "Sell Paddy", d: "Live market prices" },
                { i: "🛒", t: "Buy Rice", d: "Direct from mills" },
                { i: "📱", t: "WhatsApp Updates", d: "Real-time messages" },
              ].map((b, i) => (
                <div
                  key={i}
                  style={{
                    background: "rgba(255,255,255,0.07)",
                    border: "1px solid rgba(255,255,255,0.12)",
                    borderRadius: 12,
                    padding: "12px 14px",
                    backdropFilter: "blur(8px)",
                  }}
                >
                  <div style={{ fontSize: "1rem", marginBottom: 4 }}>
                    {b.i}
                  </div>
                  <div
                    style={{
                      fontWeight: 700,
                      color: T.text,
                      fontSize: "0.8rem",
                    }}
                  >
                    {b.t}
                  </div>
                  <div
                    style={{
                      color: "rgba(241,245,242,0.45)",
                      fontSize: "0.7rem",
                      marginTop: 2,
                    }}
                  >
                    {b.d}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div
            style={{
              color: "rgba(241,245,242,0.25)",
              fontSize: "0.7rem",
            }}
          >
            © 2024 FarmConnect Sri Lanka
          </div>
        </div>
      </div>

      {/* ── RIGHT: REGISTER FORM ── */}
      <div
        style={{
          background: T.card,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "48px 52px",
          overflowY: "auto",
        }}
      >
        <div style={{ width: "100%", maxWidth: 420 }}>
          <div style={{ marginBottom: 28 }}>
            <h3
              style={{
                fontFamily: "Georgia,serif",
                fontSize: "1.7rem",
                fontWeight: 900,
                color: T.text,
                margin: "0 0 6px",
              }}
            >
              Create Account
            </h3>
            <p
              style={{
                color: T.low,
                fontSize: "0.83rem",
                margin: 0,
              }}
            >
              Fill in your details to get started. WhatsApp messages will be sent to your phone.
            </p>
          </div>

          {error && (
            <div
              style={{
                background: "rgba(239,68,68,0.1)",
                border: "1px solid rgba(239,68,68,0.3)",
                borderRadius: 10,
                padding: "11px 16px",
                marginBottom: 18,
                color: "#f87171",
                fontSize: "0.83rem",
                display: "flex",
                gap: 8,
                alignItems: "center",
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
                borderRadius: 10,
                padding: "11px 16px",
                marginBottom: 18,
                color: "#86efac",
                fontSize: "0.83rem",
                display: "flex",
                gap: 8,
                alignItems: "center",
              }}
            >
              ✅ {success}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 14,
            }}
          >
            <Field label="USERNAME">
              <input
                value={form.username}
                onChange={(e) => set("username", e.target.value)}
                placeholder="Choose your username"
                required
                style={INP}
              />
            </Field>

            <Field label="PHONE NUMBER (Sri Lankan)">
              <input
                value={form.phone}
                onChange={(e) =>
                  set("phone", e.target.value.replace(/\D/g, ""))
                }
                placeholder="94XXXXXXXXX (11 digits)"
                required
                style={INP}
              />
              <small
                style={{
                  color: T.low,
                  fontSize: "0.7rem",
                  marginTop: 4,
                  display: "block",
                }}
              >
                📱 You'll receive WhatsApp confirmations on this number
              </small>
            </Field>

            <Field label="PASSWORD">
              <div style={{ position: "relative" }}>
                <input
                  type={showPw ? "text" : "password"}
                  value={form.password}
                  onChange={(e) => set("password", e.target.value)}
                  placeholder="Min. 6 characters"
                  required
                  style={{ ...INP, paddingRight: 46 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPw((p) => !p)}
                  style={{
                    position: "absolute",
                    right: 14,
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: T.low,
                    fontSize: "0.85rem",
                  }}
                >
                  {showPw ? "👁" : "👁‍🗨"}
                </button>
              </div>
            </Field>

            <Field label="CONFIRM PASSWORD">
              <input
                type="password"
                value={form.confirmPassword}
                onChange={(e) =>
                  set("confirmPassword", e.target.value)
                }
                placeholder="Repeat password"
                required
                style={{
                  ...INP,
                  borderColor:
                    form.confirmPassword &&
                    form.confirmPassword !== form.password
                      ? "rgba(239,68,68,0.5)"
                      : undefined,
                }}
              />
            </Field>

            <button
              type="submit"
              disabled={loading}
              style={{
                background: loading
                  ? "#1a3828"
                  : `linear-gradient(135deg,${T.greenDk},${T.green})`,
                color: "#fff",
                border: "none",
                borderRadius: 12,
                padding: "14px",
                fontSize: "0.93rem",
                fontWeight: 800,
                cursor: loading ? "not-allowed" : "pointer",
                fontFamily: "inherit",
                marginTop: 6,
                boxShadow: loading
                  ? "none"
                  : `0 0 26px ${T.green}44`,
                transition: "all 0.2s",
              }}
            >
              {loading ? "Creating Account…" : "Create Account →"}
            </button>
          </form>

          <div
            style={{
              textAlign: "center",
              marginTop: 20,
              color: T.low,
              fontSize: "0.82rem",
            }}
          >
            Already have an account?{" "}
            <span
              onClick={() => setCurrentPage("Sign In")}
              style={{
                color: T.gold,
                cursor: "pointer",
                fontWeight: 700,
              }}
            >
              Sign In
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label
        style={{
          display: "block",
          fontSize: "0.69rem",
          fontWeight: 700,
          color: "rgba(241,245,242,0.42)",
          textTransform: "uppercase",
          letterSpacing: "0.1em",
          marginBottom: 7,
        }}
      >
        {label}
      </label>
      {children}
    </div>
  );
}
