import Zoom from "../components/Zoom";
import Progress from "../components/Progress";
import { categories } from "../categories";
import { useEffect, useMemo, useState } from "react";
import {
  LogOut,
  Package,
  ShoppingBag,
  Plus,
  RefreshCw,
  Trash2,
  Edit3,
  LayoutDashboard,
  IndianRupee,
  Clock,
  CheckCircle2,
  MapPin,
  UserRound,
} from "lucide-react";
import { adminApi as api } from "../services/api";
const empty = {
  name: "",
  description: "",
  category: categories[0],
  price: "",
  stock: "10",
  image: "",
  badge: "Handmade",
  featured: false,
};
const money = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
export default function Admin() {
  const [token, setToken] = useState(sessionStorage.getItem("tgc_admin_token"));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [tab, setTab] = useState("dashboard");
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  const [verified, setVerified] = useState(false);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  async function load() {
    try {
      const [o, p] = await Promise.all([
        api.get("/orders/admin"),
        api.get("/products/admin/all"),
      ]);
      if (token !== sessionStorage.getItem("tgc_admin_token")) return;
      setVerified(true);
      setOrders(o.data);
      setProducts(p.data);
      setError("");
    } catch (e) {
      setError(e.response?.data?.message || "Unable to load admin data");
      if ([401, 403].includes(e.response?.status)) logout();
    }
  }
  useEffect(() => {
    if (!token) return;
    load();
    const recheck = () => {
      if (document.visibilityState === "visible") load();
    };
    document.addEventListener("visibilitychange", recheck);
    const expiry = setTimeout(logout, 7200000);
    return () => {
      clearTimeout(expiry);
      document.removeEventListener("visibilitychange", recheck);
    };
  }, [token]);
  async function login(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { data } = await api.post("/auth/login", { email, password });
      sessionStorage.setItem("tgc_admin_token", data.token);
      setToken(data.token);
      setPassword("");
      setTab("dashboard");
    } catch (e) {
      setError(e.response?.data?.message || "Login failed");
    } finally {
      setBusy(false);
    }
  }
  function logout() {
    const old = sessionStorage.getItem("tgc_admin_token");
    if (old)
      api
        .post(
          "/auth/logout",
          {},
          { headers: { Authorization: "Bearer " + old } },
        )
        .catch(() => {});
    setVerified(false);
    setOrders([]);
    setProducts([]);
    setPassword("");
    sessionStorage.removeItem("tgc_admin_token");
    setToken(null);
  }
  async function status(id, status) {
    try {
      await api.patch(`/orders/${id}/status`, { status });
      await load();
    } catch (e) {
      setError(e.response?.data?.message || "Could not update order");
    }
  }
  async function uploadImage(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError("Image must be 8 MB or smaller.");
      return;
    }
    setUploading(true);
    setError("");
    try {
      const image = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("Could not read image"));
        reader.readAsDataURL(file);
      });
      const { data } = await api.post("/uploads/product-image", { image });
      setForm((old) => ({ ...old, image: data.url }));
    } catch (err) {
      setError(err.response?.data?.message || "Image upload failed.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }
  async function saveProduct(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        stock: Number(form.stock),
      };
      if (editing) await api.put(`/products/${editing}`, payload);
      else await api.post("/products", payload);
      setForm(empty);
      setEditing(null);
      await load();
    } catch (e) {
      setError(e.response?.data?.message || "Could not save product");
    } finally {
      setBusy(false);
    }
  }
  function edit(p) {
    setEditing(p._id);
    setForm({
      name: p.name,
      description: p.description,
      category: p.category,
      price: p.price,
      stock: p.stock,
      image: p.image,
      badge: p.badge || "",
      featured: p.featured || false,
    });
    setTab("products");
  }
  async function remove(id) {
    if (!confirm("Delete this product?")) return;
    try {
      await api.delete(`/products/${id}`);
      load();
    } catch (e) {
      setError(e.response?.data?.message || "Could not delete product");
    }
  }
  const stats = useMemo(() => {
    const active = orders.filter(
      (o) => !["Cancelled", "Rejected"].includes(o.status),
    );
    const delivered = orders.filter((o) => o.status === "Delivered");
    return {
      revenue: delivered.reduce((s, o) => s + o.total, 0),
      pipeline: active
        .filter((o) => o.status !== "Delivered")
        .reduce((s, o) => s + o.total, 0),
      pending: orders.filter((o) => o.status === "Pending").length,
      delivered: delivered.length,
      orders: orders.length,
      avg: active.length
        ? active.reduce((s, o) => s + o.total, 0) / active.length
        : 0,
    };
  }, [orders]);
  if (token && !verified)
    return (
      <main className="admin-login">
        <section className="login-card">
          {error ? (
            <>
              <p role="alert">{error}</p>
              <button onClick={load}>Retry</button>{" "}
              <button onClick={logout}>Sign out</button>
            </>
          ) : (
            "Verifying admin access…"
          )}
        </section>
      </main>
    );
  if (!token)
    return (
      <main className="admin-login">
        <form onSubmit={login} className="login-card">
          <span className="eyebrow">THE GLOSSY CHAIN · STUDIO</span>
          <h1>Admin sign in</h1>
          <p>Manage your products and orders.</p>
          <label>
            Email
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label>
            Password
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          {error && <p className="error">{error}</p>}
          <button className="btn-primary full" disabled={busy}>
            {busy ? "Signing in…" : "Sign in"}
          </button>
          <p className="account-switch">
            <a href="/password/admin/forgot">Forgot password?</a>
          </p>
        </form>
      </main>
    );
  return (
    <main className="admin-page">
      <aside className="admin-sidebar">
        <div className="footer-brand">
          theglossychain<span> ✿</span>
        </div>
        <small>STUDIO DASHBOARD</small>
        <button
          className={tab === "dashboard" ? "active" : ""}
          onClick={() => setTab("dashboard")}
        >
          <LayoutDashboard /> Dashboard
        </button>
        <button
          className={tab === "orders" ? "active" : ""}
          onClick={() => setTab("orders")}
        >
          <ShoppingBag /> Orders
        </button>
        <button
          className={tab === "products" ? "active" : ""}
          onClick={() => setTab("products")}
        >
          <Package /> Products
        </button>
        <button onClick={load}>
          <RefreshCw /> Refresh data
        </button>
        <button
          onClick={() => window.location.assign("/password/admin/change")}
        >
          Change password
        </button>
        <button onClick={logout}>
          <LogOut /> Sign out
        </button>
      </aside>
      <section className="admin-content">
        <div className="admin-top">
          <div>
            <span className="eyebrow">YOUR LITTLE BUSINESS</span>
            <h1>
              {tab === "dashboard"
                ? "Dashboard"
                : tab === "orders"
                  ? "Orders"
                  : "Products"}
            </h1>
          </div>
          <span className="admin-count">
            {tab === "orders" ? orders.length : products.length}{" "}
            {tab === "orders" ? "orders" : "products"}
          </span>
        </div>
        {error && <p className="error">{error}</p>}
        {tab === "dashboard" && (
          <>
            <div className="sales-grid">
              <article className="sales-card sales-feature">
                <span>
                  <IndianRupee size={17} /> Completed sales
                </span>
                <strong>{money(stats.revenue)}</strong>
                <small>Revenue from delivered orders</small>
              </article>
              <article className="sales-card">
                <span>
                  <ShoppingBag size={17} /> Total orders
                </span>
                <strong>{stats.orders}</strong>
                <small>All orders received</small>
              </article>
              <article className="sales-card">
                <span>
                  <Clock size={17} /> Pending orders
                </span>
                <strong>{stats.pending}</strong>
                <small>Need your attention</small>
              </article>
              <article className="sales-card">
                <span>
                  <CheckCircle2 size={17} /> Delivered
                </span>
                <strong>{stats.delivered}</strong>
                <small>Successfully completed</small>
              </article>
            </div>
            <div className="dashboard-lower">
              <section className="dashboard-panel">
                <div className="panel-heading">
                  <h2>Recent orders</h2>
                  <button
                    className="text-action"
                    onClick={() => setTab("orders")}
                  >
                    View all →
                  </button>
                </div>
                {orders.slice(0, 5).map((o) => (
                  <div className="recent-order" key={o._id}>
                    <div>
                      <b>{o.customer?.name || "Customer"}</b>
                      <small>
                        {o.orderNumber} ·{" "}
                        {new Date(o.createdAt).toLocaleDateString("en-IN")}
                      </small>
                    </div>
                    <strong>{money(o.total)}</strong>
                    <span
                      className={`status-chip status-${o.status.toLowerCase()}`}
                    >
                      {o.status}
                    </span>
                  </div>
                ))}
                {!orders.length && (
                  <p className="empty-state">
                    No orders yet. New orders will appear here.
                  </p>
                )}
              </section>
              <section className="dashboard-panel inventory-panel">
                <h2>Store overview</h2>
                <div>
                  <span>Active products</span>
                  <b>{products.filter((p) => p.active !== false).length}</b>
                </div>
                <div>
                  <span>Units in stock</span>
                  <b>
                    {products.reduce((s, p) => s + (Number(p.stock) || 0), 0)}
                  </b>
                </div>
                <div>
                  <span>Order value in pipeline</span>
                  <b>{money(stats.pipeline)}</b>
                </div>
                <div>
                  <span>Average order value</span>
                  <b>{money(stats.avg)}</b>
                </div>
                <button
                  className="btn-secondary full"
                  onClick={() => setTab("products")}
                >
                  Manage products
                </button>
              </section>
            </div>
          </>
        )}
        {tab === "orders" && (
          <div className="order-list">
            {orders.map((o) => (
              <article key={o._id} className="order-box">
                <header>
                  <b>
                    {o.orderNumber} ·{" "}
                    {new Date(o.createdAt).toLocaleDateString("en-IN")}
                  </b>
                  <strong>{money(o.total)}</strong>
                </header>
                <div className="order-info">
                  <div>
                    <b>{o.customer.name}</b>
                    <br />
                    {o.customer.phone}
                    <br />
                    {o.customer.email}
                  </div>
                  <div>
                    <MapPin size={14} />{" "}
                    {[
                      o.customer.address,
                      o.customer.city,
                      o.customer.state,
                      o.customer.pincode,
                    ].join(", ")}
                    {o.customer.notes && <p>Note: {o.customer.notes}</p>}
                  </div>
                  <div>
                    {o.items.map((i, n) => (
                      <p key={n}>
                        {i.name} × {i.quantity}
                      </p>
                    ))}
                  </div>
                </div>
                <Progress order={o} update={status} />
              </article>
            ))}
            {!orders.length && <p>No orders yet.</p>}
          </div>
        )}
        {tab === "products" && (
          <div className="admin-products">
            <form className="product-editor" onSubmit={saveProduct}>
              <h2>{editing ? "Edit product" : "Add a product"}</h2>
              <label>
                Product name
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </label>
              <label>
                Description
                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                />
              </label>
              <div className="form-grid">
                <label>
                  Category
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                  >
                    {[...new Set([...categories, form.category])].map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Price (₹)
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.price}
                    onChange={(e) =>
                      setForm({ ...form, price: e.target.value })
                    }
                  />
                </label>
                <label>
                  Stock
                  <input
                    type="number"
                    min="0"
                    value={form.stock}
                    onChange={(e) =>
                      setForm({ ...form, stock: e.target.value })
                    }
                  />
                </label>
                <label>
                  Badge
                  <input
                    value={form.badge}
                    onChange={(e) =>
                      setForm({ ...form, badge: e.target.value })
                    }
                  />
                </label>
              </div>
              <label>
                Product image{" "}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={uploadImage}
                  disabled={uploading}
                />
                <small>
                  {uploading
                    ? "Uploading image to Cloudinary…"
                    : form.image
                      ? "Image uploaded and ready to save."
                      : "Choose an image (maximum 8 MB)."}{" "}
                </small>
              </label>
              {form.image && (
                <Zoom
                  className="admin-upload-preview"
                  src={form.image}
                  alt="Product preview"
                />
              )}
              <label className="check-label">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) =>
                    setForm({ ...form, featured: e.target.checked })
                  }
                />{" "}
                Featured product
              </label>
              <button
                className="btn-primary full"
                disabled={busy || uploading || !form.image}
              >
                {editing ? "Save changes" : "Add product"}
              </button>
              {editing && (
                <button
                  type="button"
                  className="btn-secondary full"
                  onClick={() => {
                    setEditing(null);
                    setForm(empty);
                  }}
                >
                  Cancel edit
                </button>
              )}
            </form>
            <div className="admin-product-list">
              {products.map((p) => (
                <div className="admin-product" key={p._id}>
                  <Zoom src={p.image} alt={p.name} />
                  <div>
                    <b>{p.name}</b>
                    <small>
                      ₹{p.price} · Stock {p.stock}
                    </small>
                  </div>
                  <button onClick={() => edit(p)}>
                    <Edit3 size={16} />
                  </button>
                  <button onClick={() => remove(p._id)}>
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
