import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../services/api";
export default function Password() {
  const { role, action } = useParams();
  const [token] = useState(() => window.location.hash.slice(1));
  const [message, setMessage] = useState(""),
    [done, setDone] = useState(false),
    [busy, setBusy] = useState(false);
  const admin = role === "admin",
    back = admin ? "/admin" : "/account",
    forgot = action === "forgot",
    change = action === "change";
  useEffect(() => {
    if (window.location.hash)
      history.replaceState(null, "", window.location.pathname);
  }, []);
  if (
    !["customer", "admin"].includes(role) ||
    !["forgot", "reset", "change"].includes(action)
  )
    return <Link to="/">Back to shop</Link>;
  async function submit(e) {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    if (!forgot && fields.password !== fields.confirm)
      return setMessage("The new passwords do not match.");
    delete fields.confirm;
    setBusy(true);
    setMessage("");
    try {
      const key = "tgc_" + role + "_token";
      if (action === "reset") fields.token = token;
      const result = await api.post(
        (admin ? "/auth/" : "/customers/auth/") + action,
        fields,
        change
          ? {
              headers: {
                Authorization: "Bearer " + sessionStorage.getItem(key),
              },
            }
          : {},
      );
      if (!forgot) {
        sessionStorage.removeItem(key);
        if (!admin) sessionStorage.removeItem("tgc_customer");
      }
      setMessage(
        forgot
          ? result.data.message
          : "Password updated. Sign in again on your devices.",
      );
      setDone(true);
    } catch (err) {
      setMessage(
        err.response?.data?.message || "Unable to continue. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="account-page">
      <section className="account-card">
        <span className="eyebrow">
          THE GLOSSY CHAIN · {admin ? "ADMIN" : "CUSTOMER"}
        </span>
        <h1>
          {forgot
            ? "Forgot password?"
            : change
              ? "Change password"
              : "Reset password"}
        </h1>
        {!done && (
          <form className="account-form" onSubmit={submit}>
            {forgot ? (
              <label>
                Account email
                <input
                  required
                  type="email"
                  autoComplete="email"
                  name="email"
                />
              </label>
            ) : (
              <>
                {change && (
                  <label>
                    Current password
                    <input
                      required
                      type="password"
                      autoComplete="current-password"
                      name="current"
                    />
                  </label>
                )}
                <label>
                  New password
                  <input
                    type="password"
                    name="password"
                    required
                    minLength={15}
                    autoComplete="new-password"
                  />
                  <small>
                    Use at least 15 characters and up to 72 UTF-8 bytes.
                  </small>
                </label>
                <label>
                  Confirm new password
                  <input
                    type="password"
                    name="confirm"
                    required
                    autoComplete="new-password"
                  />
                </label>
              </>
            )}
            <button className="btn-primary" disabled={busy}>
              {busy
                ? "Please wait…"
                : forgot
                  ? "Send reset link"
                  : "Save password"}
            </button>
          </form>
        )}
        <p role="status">{message}</p>
        <p className="account-switch">
          <Link to={back}>{done ? "Return to sign in" : "Go back"}</Link>
        </p>
      </section>
    </main>
  );
}
