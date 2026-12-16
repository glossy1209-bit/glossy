import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../services/api";
import Progress from "../components/Progress";

function useOrders(query) {
  const [data, setData] = useState(null),
    [error, setError] = useState("");
  useEffect(() => {
    let active = true,
      timer;
    setData(null);
    setError("");
    if (!query) return;
    async function refresh() {
      try {
        const result =
          query === "mine"
            ? await api.get("/orders/mine", {
                headers: {
                  Authorization:
                    "Bearer " + sessionStorage.getItem("tgc_customer_token"),
                },
              })
            : await api.post("/orders/track", query);
        if (active) {
          setData(result.data);
          setError("");
        }
      } catch (e) {
        if (active)
          setError(
            e.response?.status === 429
              ? "Too many attempts. Try again in 15 minutes."
              : e.response?.data?.message ||
                  "Unable to update tracking. Please try again.",
          );
        return;
      }
      if (active) timer = setTimeout(refresh, 30000);
    }
    refresh();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query]);
  return [data, error];
}

export function MyOrders() {
  const [orders, error] = useOrders("mine");
  return (
    <div className="history">
      <h2>My orders</h2>
      {error && <p role="alert">{error}</p>}
      {!error && !orders && "Loading…"}
      {orders?.length === 0 && "No orders yet."}
      {orders?.map((o) => (
        <article key={o.orderNumber}>
          <b>
            {o.orderNumber} · ₹{o.total}
          </b>
          <p>{o.items.map((x) => x.name + " × " + x.quantity).join(", ")}</p>
          <Progress order={o} />
        </article>
      ))}
      <Link to="/track">Track a guest order →</Link>
    </div>
  );
}

export default function OrderSuccess() {
  const { id } = useParams();
  const [query, setQuery] = useState(() =>
    id && sessionStorage.getItem("track-" + id)
      ? { orderNumber: id, phone: sessionStorage.getItem("track-" + id) }
      : null,
  );
  const [order, error] = useOrders(query);
  return (
    <main className="account-page">
      <section className="account-card tracking">
        <span className="eyebrow">THE GLOSSY CHAIN · ORDER TRACKING</span>
        <h1>
          {order
            ? order.orderNumber
            : id && query?.orderNumber === id
              ? "Order " + id
              : "Track your order"}
        </h1>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        {order ? (
          <>
            <p>
              Placed on {new Date(order.createdAt).toLocaleDateString("en-IN")}{" "}
              · Save this number for later.
            </p>
            <Progress order={order} />
            <button className="btn-secondary" onClick={() => setQuery(null)}>
              Track another order
            </button>
          </>
        ) : query && !error ? (
          <p>Checking your order…</p>
        ) : (
          <form
            className="account-form"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              setQuery({
                orderNumber: f.get("number").trim().toUpperCase(),
                phone: f.get("phone").trim(),
              });
            }}
          >
            <label>
              Order number
              <input
                required
                name="number"
                defaultValue={query?.orderNumber || id || ""}
                placeholder="TGC-12345678"
              />
            </label>
            <label>
              Phone used at checkout
              <input
                required
                name="phone"
                inputMode="numeric"
                pattern="[0-9]{10}"
                placeholder="10 digits"
              />
            </label>
            <button className="btn-primary">Check progress</button>
          </form>
        )}
        <p>
          <Link to="/account">My account</Link> ·{" "}
          <Link to="/">Back to shop</Link>
        </p>
      </section>
    </main>
  );
}
