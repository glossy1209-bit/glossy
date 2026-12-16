import { MyOrders } from "./OrderSuccess";
import { useLocation } from "react-router-dom";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Heart, ArrowLeft } from "lucide-react";
import api from "../services/api";
export default function Account() {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();
  const location = useLocation();
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const endpoint =
        mode === "register"
          ? "/customers/auth/register"
          : "/customers/auth/login";
      const { data } = await api.post(endpoint, form);
      sessionStorage.setItem("tgc_customer_token", data.token);
      sessionStorage.setItem("tgc_customer", JSON.stringify(data.customer));
      nav(location.state?.checkout ? "/checkout" : "/account");
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not sign in. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  function signOut() {
    api
      .post(
        "/customers/auth/logout",
        {},
        {
          headers: {
            Authorization:
              "Bearer " + sessionStorage.getItem("tgc_customer_token"),
          },
        },
      )
      .catch(() => {});
    sessionStorage.removeItem("tgc_customer_token");
    sessionStorage.removeItem("tgc_customer");
    setForm({ name: "", email: "", phone: "", password: "" });
  }
  const customer = JSON.parse(sessionStorage.getItem("tgc_customer") || "null");
  if (customer)
    return (
      <main className="account-page">
        <section className="account-card tracking">
          <span className="eyebrow">THE GLOSSY CHAIN · YOUR ACCOUNT</span>
          <div className="account-heart">
            <Heart />
          </div>
          <h1>Hello, {customer.name.split(" ")[0]} ♡</h1>
          <p>You are signed in as {customer.email}.</p>
          <MyOrders />
          <div className="account-actions">
            <Link className="btn-primary full" to="/checkout">
              Continue to checkout
            </Link>
            <Link className="btn-secondary full" to="/password/customer/change">
              Change password
            </Link>
            <button className="btn-secondary full" onClick={signOut}>
              Sign out
            </button>
          </div>
        </section>
      </main>
    );
  return (
    <main className="account-page">
      <section className="account-card">
        <Link to="/" className="account-back">
          <ArrowLeft size={15} /> Back to shop
        </Link>
        <span className="eyebrow">
          THE GLOSSY CHAIN · LITTLE THINGS, LOTS OF LOVE
        </span>
        <div className="account-heart">
          <Heart />
        </div>
        <h1>
          {mode === "login"
            ? "Welcome back, lovely!"
            : "Create your little account"}
        </h1>
        <p>
          {mode === "login"
            ? "Sign in to make checkout quicker."
            : "Save your details for a sweeter checkout next time."}
        </p>
        <form onSubmit={submit} className="account-form">
          {mode === "register" && (
            <label>
              Your name
              <input
                name="name"
                value={form.name}
                onChange={change}
                required
                autoComplete="name"
              />
            </label>
          )}
          <label>
            Email address
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={change}
              required
              autoComplete="email"
            />
          </label>
          {mode === "register" && (
            <label>
              Phone number <span>(optional)</span>
              <input
                name="phone"
                value={form.phone}
                onChange={change}
                pattern="[0-9]{10}"
                placeholder="10 digit mobile number"
              />
            </label>
          )}
          <label>
            Password
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={change}
              required
              minLength={mode === "register" ? 15 : 1}
              autoComplete={
                mode === "login" ? "current-password" : "new-password"
              }
            />
            {mode === "register" && <small>Use at least 15 characters.</small>}
          </label>
          {error && <p className="error">{error}</p>}
          <button className="btn-primary full" disabled={busy}>
            {busy
              ? "Please wait…"
              : mode === "login"
                ? "Sign in"
                : "Create account"}
          </button>
        </form>
        {mode === "login" && (
          <p className="account-switch">
            <Link to="/password/customer/forgot">Forgot password?</Link>
          </p>
        )}
        <p className="account-switch">
          {mode === "login" ? "New here?" : "Already have an account?"}{" "}
          <button
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setError("");
            }}
          >
            {mode === "login" ? "Create an account" : "Sign in"}
          </button>
        </p>
        <p className="account-guest">
          You can also <Link to="/checkout">continue as a guest</Link> without
          creating an account.
        </p>
      </section>
    </main>
  );
}
