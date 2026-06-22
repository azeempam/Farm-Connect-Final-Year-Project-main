import express    from "express";
import cors       from "cors";
import dotenv     from "dotenv";
import path       from "path";
import { fileURLToPath } from "url";
import pool       from "./config/db.js";
import adminAuth  from "./middleware/adminAuth.js";
import WhatsAppService from "./services/whatsappService.js";

import authRoutes        from "./routes/auth.routes.js";
import bookingAgrRoutes  from "./routes/bookingAgricultural.routes.js";
import ordersRoutes      from "./routes/orders.routes.js";
import farmerRoutes      from "./routes/farmer.routes.js";
import adminRoutes       from "./routes/admin.routes.js";
import vehicleRoutes     from "./routes/vehicle.routes.js";
import millRoutes        from "./routes/riceMill.routes.js";
import riceTypeRoutes    from "./routes/riceType.routes.js";
import marketplaceRoutes from "./routes/marketplace.routes.js";
import paddyTypeRoutes   from "./routes/paddyType.routes.js";
import bookingRoutes     from "./routes/booking.routes.js";
import sellingRoutes     from "./routes/selling.routes.js";
import riceRoutes        from "./routes/rice.routes.js";
import { createOrder, getAllOrders, getOrderById, updateOrder, deleteOrder } from "./controllers/orders.controller.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);

const app = express();

// ── CORS ─────────────────────────────────────────────────────────
app.use(cors({ origin: "*", exposedHeaders: ["Content-Type"] }));
app.use(express.json());

// ── Static: serve uploaded images ────────────────────────────────
// URL:  http://localhost:8080/uploads/vehicles/file.jpg
// Path: <backend>/uploads/vehicles/file.jpg
const uploadsPath = path.join(__dirname, "uploads");
app.use("/uploads", express.static(uploadsPath, {
  setHeaders(res) {
    res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    res.setHeader("Access-Control-Allow-Origin", "*");
  }
}));
console.log(`📂 Serving uploads from: ${uploadsPath}`);

// ── API Routes ────────────────────────────────────────────────────
app.use("/api/auth",         authRoutes);
app.use("/api/bookings-agr", bookingAgrRoutes);
app.use("/api/orders",       ordersRoutes);
app.use("/api/farmers",      farmerRoutes);
app.use("/api/admin",        adminRoutes);
app.use("/api/vehicles",     vehicleRoutes);
app.use("/api/rice-mills",   millRoutes);
app.use("/api/rices",        millRoutes);       // legacy alias
app.use("/api/rice-types",   riceTypeRoutes);
app.use("/api/marketplace",  marketplaceRoutes);
app.use("/api/paddy-types",  paddyTypeRoutes);
app.use("/api/bookings",     bookingRoutes);
app.use("/api/selling",      sellingRoutes);
app.use("/api/rice",         riceRoutes);

// ── ORDERS API ENDPOINTS ──────────────────────────────────────────
app.get("/api/orders-legacy",        getAllOrders);
app.get("/api/orders-legacy/:id",    getOrderById);
app.post("/api/orders-legacy",       createOrder);
app.put("/api/orders-legacy/:id",    adminAuth, updateOrder);
app.delete("/api/orders-legacy/:id", adminAuth, deleteOrder);

// ── WHATSAPP STATUS ───────────────────────────────────────────────
app.get("/api/whatsapp/status", (req, res) => {
  const status = WhatsAppService.getStatus();
  res.json({
    success: status.connected,
    message: status.connected ? "WhatsApp is connected" : "WhatsApp is not connected",
    status
  });
});

// ── WHATSAPP DEBUG SEND ───────────────────────────────────────────
app.post('/api/whatsapp/send', async (req, res) => {
  try {
    const { phone, message } = req.body;
    if (!phone || !message) return res.status(400).json({ success: false, message: 'phone and message required' });
    const ok = await WhatsAppService.sendWhatsAppMessage(phone, message);
    return res.json({ success: ok });
  } catch (err) {
    console.error('❌ /api/whatsapp/send error:', err.message);
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ── /api/users (admin) ───────────────────────────────────────────
app.get("/api/users", adminAuth, async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id,farmer_id,name,email,mobile,nic,address,land_number,created_at FROM farmers ORDER BY created_at DESC"
    );
    res.json(rows.map(f => ({
      id: f.id, farmer_id: f.farmer_id, fullName: f.name,
      email: f.email, phone: f.mobile, nic: f.nic,
      address: f.address, role: "farmer", status: "active", created_at: f.created_at,
    })));
  } catch (err) { res.status(500).json({ message: err.message }); }
});
app.put("/api/users/:id", adminAuth, async (req, res) => {
  const { fullName, name, phone, mobile } = req.body;
  try {
    await pool.query("UPDATE farmers SET name=?,mobile=? WHERE id=?", [fullName||name, phone||mobile, req.params.id]);
    res.json({ message: "Updated" });
  } catch (err) { res.status(500).json({ message: err.message }); }
});
app.delete("/api/users/:id", adminAuth, async (req, res) => {
  try {
    await pool.query("DELETE FROM farmers WHERE id=?", [req.params.id]);
    res.json({ message: "Deleted" });
  } catch (err) { res.status(500).json({ message: err.message }); }
});
app.get("/api/admin/farmers", adminAuth, async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT id,farmer_id,name,email,mobile,created_at FROM farmers ORDER BY created_at DESC");
    res.json(rows);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// ── Health ────────────────────────────────────────────────────────
const PORT = process.env.PORT || 8080;
app.get("/", (_req, res) => res.send(`✅ FarmConnect API v4.0 — uploads at ${uploadsPath}`));
app.use((err, _req, res, _next) => {
  console.error("❌ Server error:", err.stack);
  res.status(500).json({ message: err.message });
});

// ── Initialize WhatsApp Service ───────────────────────────────────
(async () => {
  try {
    console.log('🔄 Starting WhatsApp service initialization...');
    await WhatsAppService.initialize();
    console.log('✅ WhatsApp service initialized');
  } catch (error) {
    console.warn('⚠️  WhatsApp service initialization failed:', error.message);
    console.log('⏸️  Server will continue without WhatsApp until client is ready');
  }
})();

// ── Start Server ───────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀 Server → http://localhost:${PORT}`);
  console.log(`📸 Images → http://localhost:${PORT}/uploads/`);
  console.log(`📱 WhatsApp Status → http://localhost:${PORT}/api/whatsapp/status`);
});
