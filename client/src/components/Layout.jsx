import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { Heart, ShoppingBag, Menu, X, Sparkles, UserRound } from "lucide-react";
import { useShop } from "../context/ShopContext";
export default function Layout() {
  const { cartCount, wishlist } = useShop();
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="announcement">
        A little happiness, handmade for you <span>✿</span> Free shipping on
        orders above ₹999
      </div>
      <header className="nav">
        <Link to="/" className="brand">
          <span className="brand-mark">
            <Sparkles size={19} />
          </span>
          <span>
            <b>theglossychain</b>
            <small>HANDMADE LITTLE TREASURES</small>
          </span>
        </Link>
        <button
          className="mobile-menu"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav className={open ? "nav-links open" : "nav-links"}>
          <NavLink to="/" onClick={() => setOpen(false)}>
            Home
          </NavLink>
          <a href="/#shop" onClick={() => setOpen(false)}>
            Shop
          </a>
          <a href="/#story" onClick={() => setOpen(false)}>
            Our story
          </a>
          <NavLink to="/track" onClick={() => setOpen(false)}>
            Track order
          </NavLink>
          <a href="/#contact" onClick={() => setOpen(false)}>
            Contact
          </a>
        </nav>
        <div className="nav-actions">
          <Link
            to="/account"
            aria-label="Customer account"
            className="icon-link account-nav"
          >
            <UserRound size={18} />
          </Link>
          <Link to="/wishlist" aria-label="Wishlist" className="icon-link">
            <Heart size={19} />
            <i>{wishlist.length}</i>
          </Link>
          <Link to="/cart" className="cart-pill">
            <ShoppingBag size={16} /> Bag <b>{cartCount}</b>
          </Link>
        </div>
      </header>
      <Outlet />
      <footer id="contact" className="footer">
        <div>
          <div className="footer-brand">
            theglossychain<span> ✿</span>
          </div>
          <p>
            Little things, lots of love. Handmade pieces to make everyday feel a
            little more special.
          </p>
        </div>
        <div>
          <b>Explore</b>
          <a href="/#shop">Shop all</a>
          <Link to="/wishlist">Wishlist</Link>
          <Link to="/cart">Your bag</Link>
        </div>
        <div>
          <b>Need help?</b>
          <a href="https://www.instagram.com/theglossychain?dmpr=bGZvdDIxamxtM2h6" target="_blank" rel="noopener noreferrer">
            Message us on Instagram
          </a>
          <Link to="/track">Track order</Link>
        </div>
        <div className="copyright">
          © {new Date().getFullYear()} theglossychain. Made with love ♡
        </div>
      </footer>
    </>
  );
}
