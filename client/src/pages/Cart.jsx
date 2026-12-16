import Zoom from "../components/Zoom";
import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useShop } from "../context/ShopContext";
export default function Cart() {
  const { cart, update, subtotal } = useShop();
  const nav = useNavigate();
  if (!cart.length)
    return (
      <main className="page-wrap">
        <div className="empty-state">
          <h2>Your bag is taking a little nap ♡</h2>
          <p>There are pretty things waiting for you.</p>
          <Link className="btn-primary" to="/#shop">
            Explore the shop
          </Link>
        </div>
      </main>
    );
  return (
    <main className="page-wrap">
      <div className="page-title">
        <span className="eyebrow">YOUR LITTLE FINDS</span>
        <h1>Your bag</h1>
      </div>
      <div className="cart-layout">
        <div className="cart-items">
          {cart.map(({ product, quantity }) => (
            <div className="cart-row" key={product._id}>
              <Zoom src={product.image} alt={product.name} />
              <div className="cart-desc">
                <b>{product.name}</b>
                <span>₹{product.price}</span>
                <div className="qty">
                  <button onClick={() => update(product._id, quantity - 1)}>
                    <Minus size={13} />
                  </button>
                  {quantity}
                  <button onClick={() => update(product._id, quantity + 1)}>
                    <Plus size={13} />
                  </button>
                </div>
              </div>
              <button className="remove" onClick={() => update(product._id, 0)}>
                <Trash2 size={17} />
              </button>
            </div>
          ))}
        </div>
        <aside className="summary">
          <h3>Order summary</h3>
          <div>
            <span>Subtotal</span>
            <b>₹{subtotal}</b>
          </div>
          <div>
            <span>Shipping</span>
            <span>Calculated at checkout</span>
          </div>
          <div className="summary-total">
            <span>Total</span>
            <b>₹{subtotal}</b>
          </div>
          <button className="btn-primary full" onClick={() => nav("/checkout")}>
            Continue to checkout →
          </button>
          <small>♡ Secure checkout · Cash on delivery available</small>
        </aside>
      </div>
    </main>
  );
}
