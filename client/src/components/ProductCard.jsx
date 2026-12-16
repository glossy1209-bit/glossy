import Zoom from "./Zoom";
import { Heart, ShoppingBag } from "lucide-react";
import { useShop } from "../context/ShopContext";
export default function ProductCard({ product }) {
  const { add, wishlist, toggleWish } = useShop();
  return (
    <article className="product-card">
      <div className="product-image">
        <Zoom shop src={product.image} alt={product.name} loading="lazy" />
        <span className="product-tag">{product.badge || "Handmade"}</span>
        <button
          className={
            "wish-btn " + (wishlist.includes(product._id) ? "active" : "")
          }
          onClick={() => toggleWish(product._id)}
          aria-label="Toggle wishlist"
        >
          <Heart
            size={18}
            fill={wishlist.includes(product._id) ? "currentColor" : "none"}
          />
        </button>
        <button className="quick-add" onClick={() => add(product)}>
          <ShoppingBag size={15} /> Add to bag
        </button>
      </div>
      <div className="product-info">
        <div>
          <h3>{product.name}</h3>
          <p>{product.category}</p>
        </div>
        <strong>₹{product.price}</strong>
      </div>
    </article>
  );
}
