import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import { useShop } from "../context/ShopContext";
export default function Checkout() {
  const { cart, subtotal } = useShop();
  const savedCustomer = JSON.parse(
    sessionStorage.getItem("tgc_customer") || "null",
  );
  const [form, setForm] = useState({
    name: savedCustomer?.name || "",
    email: savedCustomer?.email || "",
    phone: savedCustomer?.phone || "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    notes: "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const nav = useNavigate();
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { data } = await api.post(
        "/orders",
        {
          customer: form,
          items: cart.map((x) => ({
            product: x.product._id,
            quantity: x.quantity,
          })),
          paymentMethod: "COD",
        },
        {
          headers: sessionStorage.getItem("tgc_customer_token")
            ? {
                Authorization: `Bearer ${sessionStorage.getItem("tgc_customer_token")}`,
              }
            : {},
        },
      );
      localStorage.removeItem("tgc_cart");
      try {
        sessionStorage.setItem("track-" + data.orderNumber, form.phone);
      } catch {}
      window.location.href = `/order-success/${data.orderNumber}`;
    } catch (err) {
      if (err.response?.status === 401) {
        sessionStorage.removeItem("tgc_customer_token");
        sessionStorage.removeItem("tgc_customer");
        nav("/account", { state: { checkout: true } });
        return;
      }
      setError(
        err.response?.data?.message ||
          "Could not place your order. Please try again.",
      );
      setBusy(false);
    }
  }
  if (!cart.length)
    return (
      <main className="page-wrap empty-state">
        Your bag is empty. <Link to="/">Go shopping</Link>
      </main>
    );
  return (
    <main className="page-wrap">
      <div className="page-title">
        <span className="eyebrow">ALMOST YOURS</span>
        <h1>Checkout</h1>
      </div>
      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={submit}>
          <h2>Delivery details</h2>
          {savedCustomer ? (
            <p className="checkout-account-note">
              Checking out as <b>{savedCustomer.email}</b> ·{" "}
              <Link to="/account">Manage account</Link>
            </p>
          ) : (
            <p className="checkout-account-note">
              Have an account?{" "}
              <Link to="/account" state={{ checkout: true }}>
                Sign in
              </Link>{" "}
              for a quicker checkout, or continue as a guest.
            </p>
          )}
          <div className="form-grid">
            <label>
              Full name
              <input required name="name" value={form.name} onChange={change} />
            </label>
            <label>
              Email address
              <input
                required
                type="email"
                name="email"
                value={form.email}
                onChange={change}
              />
            </label>
            <label>
              Phone number
              <input
                required
                pattern="[0-9]{10}"
                title="Enter 10 digit phone number"
                name="phone"
                value={form.phone}
                onChange={change}
              />
            </label>
            <label>
              PIN code
              <input
                required
                name="pincode"
                value={form.pincode}
                onChange={change}
              />
            </label>
            <label className="wide">
              Full address
              <textarea
                required
                name="address"
                value={form.address}
                onChange={change}
              />
            </label>
            <label>
              City
              <input required name="city" value={form.city} onChange={change} />
            </label>
            <label>
              State
              <input
                required
                name="state"
                value={form.state}
                onChange={change}
              />
            </label>
            <label className="wide">
              Order note (optional)
              <textarea name="notes" value={form.notes} onChange={change} />
            </label>
          </div>
          <h2>Payment</h2>
          <div className="payment-choice">
            <b>Cash on Delivery</b>
            <span>Pay when your parcel arrives.</span>
          </div>
          {error && <p className="error">{error}</p>}
          <button disabled={busy} className="btn-primary full">
            {busy ? "Placing order…" : `Place order · ₹${subtotal}`}
          </button>
        </form>
        <aside className="summary">
          <h3>Your little bundle</h3>
          {cart.map((x) => (
            <div key={x.product._id}>
              <span>
                {x.product.name} × {x.quantity}
              </span>
              <b>₹{x.product.price * x.quantity}</b>
            </div>
          ))}
          <div className="summary-total">
            <span>Total</span>
            <b>₹{subtotal}</b>
          </div>
        </aside>
      </div>
    </main>
  );
}
