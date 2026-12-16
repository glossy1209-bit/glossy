import Password from "./pages/Password";
import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ShopProvider } from "./context/ShopContext";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Wishlist from "./pages/Wishlist";
import Admin from "./pages/Admin";
import OrderSuccess from "./pages/OrderSuccess";
import Account from "./pages/Account";
import "./styles.css";
function App() {
  return (
    <ShopProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/password/:role/:action" element={<Password />} />
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/wishlist" element={<Wishlist />} />
            <Route path="/track" element={<OrderSuccess key="lookup" />} />
            <Route path="/order-success/:id" element={<OrderSuccess />} />
            <Route path="/account" element={<Account />} />
          </Route>
          <Route path="/admin" element={<Admin />} />
        </Routes>
      </BrowserRouter>
    </ShopProvider>
  );
}
createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
