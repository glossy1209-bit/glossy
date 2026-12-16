import { categories as collections } from "../categories";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  Heart,
  Flower2,
  Gift,
  PackageCheck,
  Sparkles,
} from "lucide-react";
import { useShop } from "../context/ShopContext";
import ProductCard from "../components/ProductCard";
export default function Home() {
  const { products, loading } = useShop();
  const [category, setCategory] = useState("All");
  const categories = ["All", ...collections];
  const shown = useMemo(
    () => products.filter((p) => category === "All" || p.category === category),
    [products, category],
  );
  return (
    <main>
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-copy">
            <span className="eyebrow">
              <Sparkles size={14} /> LITTLE THINGS, LOTS OF LOVE
            </span>
            <h1>
              Made with love.
              <br />
              <em>Meant to be adored.</em>
            </h1>
            <h2>Handmade keychains, keepsakes & gifts</h2>
            <p>
              Thoughtful, playful and a little bit dreamy. Discover tiny
              handmade details that make ordinary days feel special.
            </p>
            <div className="hero-buttons">
              <a className="btn-primary" href="#shop">
                Shop the collection <ArrowRight size={17} />
              </a>
              <a className="btn-secondary" href="#story">
                Our little story
              </a>
            </div>
            <div className="hero-notes">
              <span>✿ Made by hand</span>
              <span>♡ Packed with love</span>
              <span>✧ Made to gift</span>
            </div>
          </div>
          <div className="hero-art">
            <div className="hero-photo">
              <img
                src="/products/satin-flower-bouquet.webp"
                alt="Handmade satin flower bouquet"
              />
            </div>
            <div className="floating-note">
              a little
              <br />
              <b>something lovely</b> ♡
            </div>
            <span className="sparkle s1">✳</span>
            <span className="sparkle s2">✧</span>
          </div>
        </div>
        <div className="hero-bottom">
          HANDMADE WITH HEART <span>·</span> ONE-OF-A-KIND DETAILS{" "}
          <span>·</span> YOUR NEXT FAVOURITE THING
        </div>
      </section>
      <section className="collections">
        <div className="section-heading">
          <span className="eyebrow">A LITTLE SOMETHING FOR EVERYONE</span>
          <h2>Find your kind of lovely</h2>
          <p>Small details. Big happy feelings.</p>
        </div>
        <div className="collection-grid">
          {collections.map((c, i) => {
            const Icon = [
              Heart,
              Flower2,
              Sparkles,
              Heart,
              Heart,
              Gift,
              Gift,
              Flower2,
            ][i];
            return (
              <a
                key={c}
                href="#shop"
                onClick={() => setCategory(c)}
                className={
                  "collection-tile tile-" + ["pink", "cream", "lilac"][i % 3]
                }
              >
                <span className="tile-icon">
                  <Icon />
                </span>
                <b>{c}</b>
                <span className="tile-arrow">↗</span>
              </a>
            );
          })}
        </div>
      </section>
      <section className="shop-section" id="shop">
        <div className="section-heading">
          <span className="eyebrow">THE GOOD STUFF</span>
          <h2>Little things we're loving</h2>
          <p>Made slowly, chosen carefully, and ready to find a home.</p>
        </div>
        <div className="filters">
          {categories.map((c) => (
            <button
              key={c}
              className={category === c ? "selected" : ""}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
        {loading ? (
          <div className="empty-state">Gathering all the pretty things…</div>
        ) : shown.length ? (
          <div className="product-grid">
            {shown.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            No pieces in this collection just yet.
          </div>
        )}
      </section>
      <section className="story" id="story">
        <div className="story-image">
          <img
            src="/products/pearl-bow-keychain.webp"
            alt="Pearl bow handmade keychain"
          />
        </div>
        <div className="story-copy">
          <span className="eyebrow">A NOTE FROM OUR LITTLE STUDIO</span>
          <h2>
            Not mass-made.
            <br />
            <em>Made with meaning.</em>
          </h2>
          <p>
            At theglossychain, we believe the smallest things can bring the
            biggest smiles. Every piece is picked or crafted with care, so your
            everyday essentials can feel a little more you.
          </p>
          <div className="story-points">
            <span>
              <Heart /> Thoughtful details
            </span>
            <span>
              <PackageCheck /> Packed with care
            </span>
            <span>
              <Sparkles /> A little bit of magic
            </span>
          </div>
        </div>
      </section>
    </main>
  );
}
