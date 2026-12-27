import { useState, useEffect, useRef } from "react";

// ─── Data ───────────────────────────────────────────────────────────────────
const CATEGORIES = [
  { label: "Fruits & Veggies", emoji: "🥦", bg: "#F0FDF4" },
  { label: "Dairy & Eggs",     emoji: "🥛", bg: "#FEF9C3" },
  { label: "Snacks",           emoji: "🍿", bg: "#FFF7ED" },
  { label: "Beverages",        emoji: "🧃", bg: "#EFF6FF" },
  { label: "Bakery",           emoji: "🍞", bg: "#FDF4FF" },
  { label: "Cleaning",         emoji: "🧹", bg: "#F0F9FF" },
  { label: "Personal Care",    emoji: "🧴", bg: "#FFF1F2" },
  { label: "Pharmacy",         emoji: "💊", bg: "#F0FDFA" },
];

const OFFERS = [
  { title: "Flat 30% off",    sub: "Fresh Vegetables",  emoji: "🍅", bg: "#FEF2F2" },
  { title: "Buy 2 Get 1",     sub: "Personal Care",     emoji: "🧴", bg: "#EFF6FF" },
  { title: "Free delivery",   sub: "Dairy orders ₹199+",emoji: "🥛", bg: "#F0FDF4" },
  { title: "20% off",         sub: "Morning Essentials", emoji: "☕", bg: "#FFF7ED" },
];

const BRAND = "#7C3AED";
const BRAND_DARK = "#5B21B6";
const BRAND_LIGHT = "#EDE9FE";

// ─── Shared helpers ──────────────────────────────────────────────────────────
const discount = (p) => p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
const cartTotal = (cart, products) =>
  Object.entries(cart).reduce((s, [id, qty]) => {
    const p = products.find(p => p.id === +id);
    return s + (p ? p.price * qty : 0);
  }, 0);
const cartSavings = (cart, products) =>
  Object.entries(cart).reduce((total, [id, qty]) => {
    const product = products.find(p => p.id === +id);

    if (!product || !product.oldPrice) return total;

    return total + (product.oldPrice - product.price) * qty;
  }, 0);
const cartCount = (cart) => Object.values(cart).reduce((a, b) => a + b, 0);

// ─── Qty Control ─────────────────────────────────────────────────────────────
function QtyCtrl({ qty, onAdd, onRemove, small }) {
  const pad = small ? "4px 10px" : "8px 14px";
  const fs = small ? 13 : 15;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: small ? 6 : 10,
      background: BRAND_LIGHT, borderRadius: 10, padding: pad }}>
      <button onClick={onRemove} style={{ background: "none", border: "none",
        color: BRAND, fontSize: small ? 18 : 22, cursor: "pointer", lineHeight: 1, fontWeight: 400 }}>−</button>
      <span style={{ fontSize: fs, fontWeight: 500, color: BRAND, minWidth: 14, textAlign: "center" }}>{qty}</span>
      <button onClick={onAdd} style={{ background: "none", border: "none",
        color: BRAND, fontSize: small ? 18 : 22, cursor: "pointer", lineHeight: 1, fontWeight: 400 }}>+</button>
    </div>
  );
}

// ─── Add Button ──────────────────────────────────────────────────────────────
function AddBtn({ product, cart, onAdd, onRemove, small }) {
  const qty = cart[product.id] || 0;
  const pad = small ? "5px 12px" : "8px 18px";
  const fs = small ? 12 : 14;
  if (qty === 0) {
    return (
      <button onClick={() => onAdd(product.id)}
        style={{ background: BRAND, color: "white", border: "none", borderRadius: 8,
          padding: pad, fontSize: fs, fontWeight: 500, cursor: "pointer", whiteSpace: "nowrap" }}>
        ADD
      </button>
    );
  }
  return <QtyCtrl qty={qty} small={small} onAdd={() => onAdd(product.id)} onRemove={() => onRemove(product.id)} />;
}

// ─── Product Card ────────────────────────────────────────────────────────────
function ProductCard({ product, cart, onAdd, onRemove, onOpen }) {
  const disc = discount(product);
  return (
    <div onClick={() => onOpen(product)}
      style={{ background: "white", border: "0.5px solid #e5e7eb", borderRadius: 12,
        padding: 12, cursor: "pointer", display: "flex", flexDirection: "column" }}>
      <div style={{ height: 90, display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 44, background: "#f9fafb", borderRadius: 8, marginBottom: 8 }}>
        {product.emoji}
      </div>
      {disc > 0 && (
        <span style={{ fontSize: 9, background: "#FEF3C7", color: "#92400E",
          padding: "2px 5px", borderRadius: 4, fontWeight: 500, marginBottom: 3, alignSelf: "flex-start" }}>
          {disc}% off
        </span>
      )}
      <div style={{ fontSize: 13, fontWeight: 500, color: "#111", marginBottom: 2, lineHeight: 1.3, flex: 1 }}>
        {product.name}
      </div>
      <div style={{ fontSize: 11, color: "#6b7280", marginBottom: 8 }}>{product.weight}</div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 4 }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 500, color: "#111" }}>₹{product.price}</div>
          {product.oldPrice && <div style={{ fontSize: 10, color: "#9ca3af", textDecoration: "line-through" }}>₹{product.oldPrice}</div>}
        </div>
        <div onClick={e => e.stopPropagation()}>
          <AddBtn product={product} cart={cart} onAdd={onAdd} onRemove={onRemove} small />
        </div>
      </div>
    </div>
  );
}

// ─── Cart Bar ────────────────────────────────────────────────────────────────
function CartBar({ cart, products, onCheckout }) {
  const count = cartCount(cart);
  const total = cartTotal(cart, products);
  if (count === 0) return null;
  return (
    <div onClick={onCheckout}
      style={{ background: BRAND, color: "white", padding: "13px 16px", display: "flex",
        alignItems: "center", justifyContent: "space-between", cursor: "pointer",
        margin: "0 16px 16px", borderRadius: 12, position: "sticky", bottom: 16 }}>
      <div>
        <div style={{ fontSize: 11, opacity: 0.8 }}>{count} item{count !== 1 ? "s" : ""}</div>
        <div style={{ fontSize: 14, fontWeight: 500 }}>View cart</div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 14, fontWeight: 500 }}>
        ₹{total} →
      </div>
    </div>
  );
}

// ─── HOME SCREEN ─────────────────────────────────────────────────────────────
function HomeScreen({ points, products, buyAgain, cart, onAdd, onRemove, onOpenProduct, onSearch, onCategory, onCheckout }) {
  const [secs, setSecs] = useState(587);
  useEffect(() => {
    const t = setInterval(() => setSecs(s => s > 0 ? s - 1 : 0), 1000);
    return () => clearInterval(t);
  }, []);
  const mm = Math.floor(secs / 60);
  const ss = String(secs % 60).padStart(2, "0");
  const count = cartCount(cart);

  return (
    <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
      {/* Header */}
      <div style={{ padding: "14px 16px", borderBottom: "0.5px solid #e5e7eb",
        background: "white", position: "sticky", top: 0, zIndex: 10 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 28, height: 28, background: BRAND, borderRadius: 7,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 16, color: "white", fontWeight: 700 }}>⚡</div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 500 }}>Delivering to Home</div>
              <div style={{ fontSize: 11, color: "#6b7280" }}>Koregaon Park, Pune</div>
            </div>
          </div>
          <div style={{ position: "relative", cursor: "pointer" }} onClick={onCheckout}>
            <div style={{ width: 36, height: 36, borderRadius: 9, border: "0.5px solid #e5e7eb",
              background: "#f9fafb", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>
              🛒
            </div>
            {count > 0 && (
              <div style={{ position: "absolute", top: -4, right: -4, background: BRAND, color: "white",
                borderRadius: "50%", width: 16, height: 16, fontSize: 9,
                display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 500 }}>
                {count}
              </div>
            )}
          </div>
        </div>
        <div onClick={onSearch} style={{ display: "flex", alignItems: "center", gap: 10,
          background: "#f3f4f6", border: "0.5px solid #e5e7eb", borderRadius: 12,
          padding: "10px 14px", cursor: "pointer" }}>
          <span style={{ fontSize: 14 }}>🔍</span>
          <span style={{ fontSize: 14, color: "#9ca3af" }}>Search for milk, eggs, bread...</span>
        </div>
      </div>
      <div style={{
  margin: "10px 16px",
  padding: 10,
  background: "#F5F3FF",
  borderRadius: 10,
  fontSize: 13
}}>
  🎮 Points: <b>{points}</b>
</div>

      <div style={{ overflowY: "auto", flex: 1, paddingBottom: 80 }}>
        {/* Timer banner */}
        <div style={{ margin: "12px 16px", background: BRAND, borderRadius: 12, padding: "14px 16px",
          display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ color: "white" }}>
            <div style={{ fontSize: 10, opacity: 0.8, letterSpacing: 0.5, textTransform: "uppercase" }}>Estimated delivery</div>
            <div style={{ fontSize: 30, fontWeight: 500, lineHeight: 1 }}>{mm}:{ss}</div>
            <div style={{ fontSize: 12, opacity: 0.8 }}>minutes away</div>
          </div>
          <div style={{ fontSize: 36 }}>🛵</div>
        </div>

        {/* Offers */}
        <div style={{ padding: "0 16px 16px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <span style={{ fontSize: 16, fontWeight: 500 }}>Best deals today</span>
            <span style={{ fontSize: 13, color: BRAND, fontWeight: 500, cursor: "pointer" }}>See all</span>
          </div>
          <div style={{ display: "flex", gap: 10, overflowX: "auto", paddingBottom: 4, scrollbarWidth: "none" }}>
            {OFFERS.map((o, i) => (
              <div key={i} style={{ flexShrink: 0, width: 155, border: "0.5px solid #e5e7eb", borderRadius: 12, overflow: "hidden", cursor: "pointer" }}>
                <div style={{ height: 85, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, background: o.bg }}>{o.emoji}</div>
                <div style={{ padding: "10px 12px", background: "white" }}>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{o.title}</div>
                  <div style={{ fontSize: 11, color: "#6b7280", marginTop: 2 }}>{o.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Categories */}
        <div style={{ padding: "0 16px 16px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <span style={{ fontSize: 16, fontWeight: 500 }}>Shop by category</span>
            <span style={{ fontSize: 13, color: BRAND, fontWeight: 500, cursor: "pointer" }}>See all</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>
            {CATEGORIES.map(c => (
              <div key={c.label} onClick={() => onCategory(c.label)}
                style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, cursor: "pointer" }}>
                <div style={{ width: 64, height: 64, borderRadius: 12, display: "flex", alignItems: "center",
                  justifyContent: "center", fontSize: 28, border: "0.5px solid #e5e7eb", background: c.bg }}>
                  {c.emoji}
                </div>
                <span style={{ fontSize: 11, color: "#6b7280", textAlign: "center", fontWeight: 500 }}>{c.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Popular products */}
        {buyAgain.length > 0 && (
  <div style={{ padding: "0 16px 16px" }}>
    <div style={{ marginBottom: 12 }}>
      <span style={{ fontSize: 16, fontWeight: 500 }}>
        Buy again
      </span>
    </div>

    <div style={{
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 12
    }}>
      {buyAgain.map(p => (
        <ProductCard
          key={p.id}
          product={p}
          cart={cart}
          onAdd={onAdd}
          onRemove={onRemove}
          onOpen={onOpenProduct}
        />
      ))}
    </div>
  </div>
)}
        <div style={{ padding: "0 16px 16px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <span style={{ fontSize: 16, fontWeight: 500 }}>Popular right now</span>
            <span style={{ fontSize: 13, color: BRAND, fontWeight: 500, cursor: "pointer" }} onClick={onSearch}>See all</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {products.slice(0, 6).map(p => (
              <ProductCard key={p.id} product={p} cart={cart} onAdd={onAdd} onRemove={onRemove} onOpen={onOpenProduct} />
            ))}
          </div>
        </div>
      </div>

      <CartBar cart={cart} products={products} onCheckout={onCheckout} />
    </div>
  );
}

// ─── SEARCH SCREEN ───────────────────────────────────────────────────────────
function SearchScreen({ products, cart, onAdd, onRemove, onOpenProduct, onBack, onCheckout, initialCategory }) {
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState(initialCategory || "All");
  const inputRef = useRef(null);

  useEffect(() => {
    if (initialCategory) setActiveFilter(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    setTimeout(() => inputRef.current?.focus(), 100);
  }, []);

  const filters = ["All", ...new Set(products.map(p => p.cat))];
  const filtered = products.filter(p => {
    const matchCat = activeFilter === "All" || p.cat === activeFilter;
    const q = query.toLowerCase();
    const matchQ = !q || p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || p.cat.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  const count = cartCount(cart);

  return (
    <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
      {/* Top bar */}
      <div style={{ padding: "12px 16px", borderBottom: "0.5px solid #e5e7eb",
        background: "white", position: "sticky", top: 0, zIndex: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button onClick={onBack} style={{ width: 34, height: 34, borderRadius: 8,
            border: "0.5px solid #e5e7eb", background: "#f9fafb", cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>
            ←
          </button>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1,
            background: "#f3f4f6", border: "0.5px solid #e5e7eb", borderRadius: 12, padding: "9px 14px" }}>
            <span style={{ fontSize: 14 }}>🔍</span>
            <input ref={inputRef} value={query} onChange={e => setQuery(e.target.value)}
              placeholder="Search for products..."
              style={{ background: "none", border: "none", outline: "none", fontSize: 14,
                color: "#111", flex: 1, fontFamily: "inherit" }} />
            {query && (
              <button onClick={() => setQuery("")} style={{ background: "none", border: "none",
                cursor: "pointer", fontSize: 16, color: "#9ca3af", lineHeight: 1 }}>×</button>
            )}
          </div>
          <div style={{ position: "relative", cursor: "pointer" }} onClick={onCheckout}>
            <div style={{ width: 34, height: 34, borderRadius: 8, border: "0.5px solid #e5e7eb",
              background: "#f9fafb", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>
              🛒
            </div>
            {count > 0 && (
              <div style={{ position: "absolute", top: -4, right: -4, background: BRAND, color: "white",
                borderRadius: "50%", width: 15, height: 15, fontSize: 9,
                display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 500 }}>
                {count}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Filter pills */}
      <div style={{ display: "flex", gap: 8, padding: "12px 16px", overflowX: "auto", scrollbarWidth: "none",
        borderBottom: "0.5px solid #e5e7eb", flexShrink: 0 }}>
        {filters.map(f => (
          <div key={f} onClick={() => setActiveFilter(f)}
            style={{ flexShrink: 0, padding: "6px 14px", borderRadius: 20,
              border: activeFilter === f ? `1px solid ${BRAND}` : "0.5px solid #e5e7eb",
              fontSize: 12, fontWeight: 500, cursor: "pointer", whiteSpace: "nowrap",
              background: activeFilter === f ? BRAND_LIGHT : "white",
              color: activeFilter === f ? BRAND : "#6b7280", transition: "all 0.15s" }}>
            {f}
          </div>
        ))}
      </div>

      <div style={{ overflowY: "auto", flex: 1, paddingBottom: 80 }}>
        <div style={{ padding: "8px 16px 4px", fontSize: 12, color: "#6b7280" }}>
          {filtered.length} product{filtered.length !== 1 ? "s" : ""} found
        </div>
        {filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "40px 20px", color: "#9ca3af" }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>🔍</div>
            <div style={{ fontSize: 15, fontWeight: 500, marginBottom: 4 }}>No results found</div>
            <div style={{ fontSize: 13 }}>Try a different search term</div>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, padding: "8px 16px 16px" }}>
            {filtered.map(p => (
              <ProductCard key={p.id} product={p} cart={cart} onAdd={onAdd} onRemove={onRemove} onOpen={onOpenProduct} />
            ))}
          </div>
        )}
      </div>

      <CartBar cart={cart} onCheckout={onCheckout} />
    </div>
  );
}

// ─── PRODUCT DETAIL SCREEN ───────────────────────────────────────────────────
function PDPScreen({ product, cart, onAdd, onRemove, onBack, onCheckout }) {
  if (!product) return null;
  const qty = cart[product.id] || 0;
  const disc = discount(product);
  const count = cartCount(cart);

  return (
    <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
      {/* Top bar */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 16px",
        borderBottom: "0.5px solid #e5e7eb", background: "white", position: "sticky", top: 0, zIndex: 10 }}>
        <button onClick={onBack} style={{ width: 34, height: 34, borderRadius: 8,
          border: "0.5px solid #e5e7eb", background: "#f9fafb", cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>←</button>
        <div style={{ flex: 1, fontSize: 14, fontWeight: 500, color: "#6b7280" }}>{product.cat}</div>
        <div style={{ position: "relative", cursor: "pointer" }} onClick={onCheckout}>
          <div style={{ width: 34, height: 34, borderRadius: 8, border: "0.5px solid #e5e7eb",
            background: "#f9fafb", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>🛒</div>
          {count > 0 && (
            <div style={{ position: "absolute", top: -4, right: -4, background: BRAND, color: "white",
              borderRadius: "50%", width: 15, height: 15, fontSize: 9,
              display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 500 }}>{count}</div>
          )}
        </div>
      </div>

      <div style={{ overflowY: "auto", flex: 1, paddingBottom: 90 }}>
        {/* Hero */}
        <div style={{ height: 220, display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 90, background: "#f3f4f6", borderBottom: "0.5px solid #e5e7eb" }}>
          {product.emoji}
        </div>

        <div style={{ padding: 16 }}>
          {/* Tags */}
          <div style={{ display: "flex", gap: 8, marginBottom: 10, flexWrap: "wrap" }}>
            <span style={{ fontSize: 11, padding: "3px 8px", borderRadius: 4, fontWeight: 500,
              background: "#D1FAE5", color: "#065F46" }}>100% Natural</span>
            {disc > 0 && (
              <span style={{ fontSize: 11, padding: "3px 8px", borderRadius: 4, fontWeight: 500,
                background: "#FEF3C7", color: "#92400E" }}>{disc}% off</span>
            )}
          </div>

          <h1 style={{ fontSize: 20, fontWeight: 500, marginBottom: 4 }}>{product.name}</h1>
          <div style={{ fontSize: 13, color: "#6b7280", marginBottom: 12 }}>{product.weight} · {product.brand}</div>

          {/* Price */}
          <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 16 }}>
            <span style={{ fontSize: 24, fontWeight: 500 }}>₹{product.price}</span>
            {product.oldPrice && <>
              <span style={{ fontSize: 16, color: "#9ca3af", textDecoration: "line-through" }}>₹{product.oldPrice}</span>
              <span style={{ fontSize: 13, color: "#059669", fontWeight: 500 }}>Save ₹{product.oldPrice - product.price}</span>
            </>}
          </div>

          {/* Delivery info */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, background: "#f9fafb",
            borderRadius: 8, padding: "10px 14px", marginBottom: 16, border: "0.5px solid #e5e7eb" }}>
            <span style={{ fontSize: 18 }}>🛵</span>
            <div>
              <div style={{ fontSize: 13, fontWeight: 500 }}>Delivery in ~9 mins</div>
              <div style={{ fontSize: 11, color: "#6b7280" }}>Koregaon Park, Pune</div>
            </div>
          </div>

          {/* Product info table */}
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 8 }}>Product details</div>
            {[
              ["Brand", product.brand],
              ["Weight / Volume", product.weight],
              ["Shelf life", "2 days (refrigerated)"],
              ["Storage", "Refrigerate below 4°C"],
            ].map(([label, val]) => (
              <div key={label} style={{ display: "flex", justifyContent: "space-between",
                padding: "9px 0", borderBottom: "0.5px solid #f3f4f6", fontSize: 13 }}>
                <span style={{ color: "#6b7280" }}>{label}</span>
                <span style={{ fontWeight: 500 }}>{val}</span>
              </div>
            ))}
          </div>

          {/* Description */}
          <div>
            <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 8 }}>About this product</div>
            <p style={{ fontSize: 13, color: "#6b7280", lineHeight: 1.7, margin: 0 }}>{product.desc}</p>
          </div>
        </div>
      </div>

      {/* Sticky footer */}
      <div style={{ padding: "12px 16px", background: "white", borderTop: "0.5px solid #e5e7eb",
        display: "flex", alignItems: "center", gap: 12, position: "sticky", bottom: 0 }}>
        <div style={{ fontSize: 18, fontWeight: 500 }}>₹{product.price * Math.max(qty, 1)}</div>
        <div style={{ flex: 1 }}>
          {qty === 0 ? (
            <button onClick={() => onAdd(product.id)}
              style={{ width: "100%", background: BRAND, color: "white", border: "none",
                borderRadius: 12, padding: 14, fontSize: 15, fontWeight: 500, cursor: "pointer" }}>
              Add to cart
            </button>
          ) : (
            <QtyCtrl qty={qty} onAdd={() => onAdd(product.id)} onRemove={() => onRemove(product.id)} />
          )}
        </div>
      </div>
    </div>
  );
}

// ─── CHECKOUT SCREEN ─────────────────────────────────────────────────────────
function CheckoutScreen({ products, cart, setPoints, points, redeemedPoints, setRedeemedPoints, onAdd, onRemove, onBack, onOrderPlaced }) {
  const [payMethod, setPayMethod] = useState(0);
  const [ordered, setOrdered] = useState(false);

  const subtotal = cartTotal(cart, products);

// 🎯 convert points → ₹
  const discount = Math.floor(redeemedPoints / 10);

// ⚠️ max 50% rule
  const maxDiscount = subtotal * 0.5;

  const finalDiscount = Math.min(discount, maxDiscount);

  const finalTotal = subtotal - finalDiscount;
  const savings = cartSavings(cart, products);
  const delivery = subtotal > 199 ? 0 : 25;
  const platformFee = 5;
  const total = finalTotal + delivery + platformFee;
  const items = Object.entries(cart);

  const payOptions = [
    { icon: "📱", label: "UPI / PhonePe / GPay", sub: "Instant, no charges" },
    { icon: "💳", label: "Credit / Debit card",  sub: "Visa, Mastercard, RuPay" },
    { icon: "💵", label: "Cash on delivery",     sub: "Pay when delivered" },
  ];

  if (ordered) {
  return (
  <div style={{ display: "flex", flexDirection: "column", flex: 1, alignItems: "center",
    justifyContent: "center", padding: 32, textAlign: "center" }}>

    <div style={{ fontSize: 64, marginBottom: 16 }}>🎉</div>

    <div style={{ fontSize: 20, fontWeight: 500, marginBottom: 8 }}>
      Order placed!
    </div>

    <div style={{ fontSize: 14, color: "#6b7280", marginBottom: 6 }}>
      Your order is confirmed
    </div>

    <div style={{ display: "flex", alignItems: "center", gap: 8, background: BRAND_LIGHT,
      color: BRAND, borderRadius: 10, padding: "10px 18px", fontSize: 14,
      fontWeight: 500, marginBottom: 32 }}>
      🛵 Arriving in ~9 minutes
    </div>

    <div style={{ fontSize: 13, color: "#6b7280", marginBottom: 12 }}>
      Order total: ₹{total}
    </div>

    {/* 💸 SHOW DISCOUNT IF USED */}
    {redeemedPoints > 0 && (
      <div style={{
        fontSize: 13,
        color: "#16a34a",
        marginBottom: 8
      }}>
        💸 You saved ₹{finalDiscount} using points
      </div>
    )}

    {/* 🎮 POINTS EARNED */}
    <div style={{
      fontSize: 14,
      color: "green",
      fontWeight: 500,
      marginBottom: 20
    }}>
      🎉 You earned {Math.floor(total / 10) + 10} points!
    </div>

    <button
      onClick={onOrderPlaced}
      style={{
        background: BRAND,
        color: "white",
        border: "none",
        borderRadius: 12,
        padding: "13px 32px",
        fontSize: 15,
        fontWeight: 500,
        cursor: "pointer"
      }}
    >
      Back to home
    </button>

  </div>
);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
      {/* Top bar */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 16px",
        borderBottom: "0.5px solid #e5e7eb", background: "white", position: "sticky", top: 0, zIndex: 10 }}>
        <button onClick={onBack} style={{ width: 34, height: 34, borderRadius: 8,
          border: "0.5px solid #e5e7eb", background: "#f9fafb", cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>←</button>
        <div style={{ fontSize: 16, fontWeight: 500 }}>Checkout</div>
      </div>

      <div style={{ overflowY: "auto", flex: 1, paddingBottom: 90 }}>
        {/* Address */}
        <SectionCard title="🏠  Delivery address" action="Change">
          <div style={{ padding: "12px 16px", fontSize: 13, color: "#6b7280", lineHeight: 1.6 }}>
            <strong style={{ color: "#111", fontWeight: 500, display: "block", marginBottom: 2 }}>Home — Koregaon Park</strong>
            Near Lane 5, Koregaon Park, Pune, Maharashtra 411001
          </div>
        </SectionCard>

        {/* 🎮 REDEEM POINTS — ADD HERE */}
<div style={{
  margin: "12px 16px",
  padding: 12,
  border: "1px solid #eee",
  borderRadius: 12,
  background: "#fafafa"
}}>
  <div style={{ fontSize: 14, marginBottom: 8 }}>
    🎮 Available Points: <b>{points}</b>
  </div>

  <button
    onClick={() => {
      const usable = Math.min(points, subtotal * 5);
      setRedeemedPoints(usable);
    }}
    style={{
      padding: "8px 14px",
      borderRadius: 8,
      border: "none",
      background: "#7C3AED",
      color: "white",
      cursor: "pointer"
    }}
  >
    Redeem Points
  </button>

  {redeemedPoints > 0 && (
    <div style={{ marginTop: 8, color: "green", fontSize: 13 }}>
      Discount applied: ₹{finalDiscount}
    </div>
  )}
</div>

        {/* Payment */}
        <SectionCard title="💳  Payment method">
          {payOptions.map((opt, i) => (
            <div key={i} onClick={() => setPayMethod(i)}
              style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px",
                cursor: "pointer", borderBottom: i < payOptions.length - 1 ? "0.5px solid #f3f4f6" : "none" }}>
              <span style={{ fontSize: 20, width: 28, textAlign: "center" }}>{opt.icon}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{opt.label}</div>
                <div style={{ fontSize: 11, color: "#6b7280" }}>{opt.sub}</div>
              </div>
              <div style={{ width: 18, height: 18, borderRadius: "50%",
                border: `1.5px solid ${payMethod === i ? BRAND : "#d1d5db"}`,
                display: "flex", alignItems: "center", justifyContent: "center" }}>
                {payMethod === i && <div style={{ width: 10, height: 10, borderRadius: "50%", background: BRAND }} />}
              </div>
            </div>
          ))}
        </SectionCard>

        {/* Order items */}
        <SectionCard title="📦  Order items" action="Edit" onAction={onBack}>
          {items.length === 0 ? (
            <div style={{ padding: "16px", fontSize: 13, color: "#9ca3af", textAlign: "center" }}>Cart is empty</div>
          ) : (
            items.map(([id, qty]) => {
              const p = products.find(x => x.id === +id);
              return (
                <div key={id} style={{ display: "flex", alignItems: "center", gap: 10,
                  padding: "10px 16px", borderBottom: "0.5px solid #f3f4f6" }}>
                  <span style={{ fontSize: 22, width: 32, textAlign: "center" }}>{p.emoji}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{p.name}</div>
                    <div style={{ fontSize: 11, color: "#6b7280" }}>{p.weight} × {qty}</div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <QtyCtrl qty={qty} small onAdd={() => onAdd(p.id)} onRemove={() => onRemove(p.id)} />
                    <span style={{ fontSize: 13, fontWeight: 500, minWidth: 40, textAlign: "right" }}>₹{p.price * qty}</span>
                  </div>
                </div>
              );
            })
          )}
        </SectionCard>

        {/* Savings banner */}
        {savings > 0 && (
          <div style={{ margin: "0 16px 12px", background: "#D1FAE5", borderRadius: 8,
            padding: "10px 14px", display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 16 }}>🛡️</span>
            <span style={{ fontSize: 13, color: "#065F46", fontWeight: 500 }}>
              You're saving ₹{savings} on this order!
            </span>
          </div>
        )}

        {/* Bill */}
        <SectionCard title="🧾  Bill details">
          <div style={{ padding: "12px 16px" }}>
            {[
              ["Item total", `₹${subtotal}`],
              ["Delivery fee", delivery === 0 ? "FREE" : `₹${delivery}`],
              ["Platform fee", `₹${platformFee}`],
              ...(savings > 0 ? [["Total savings", `−₹${savings}`]] : []),
            ].map(([label, val]) => (
              <div key={label} style={{ display: "flex", justifyContent: "space-between",
                fontSize: 13, color: "#6b7280", padding: "5px 0" }}>
                <span>{label}</span>
                <span style={{ color: label === "Total savings" ? "#059669" : undefined,
                  color: label === "Delivery fee" && delivery === 0 ? "#059669" : undefined }}>{val}</span>
              </div>
            ))}
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 15,
              fontWeight: 500, borderTop: "0.5px solid #e5e7eb", marginTop: 8, paddingTop: 10 }}>
              <span>Total payable</span>
              <span>₹{total}</span>
            </div>
          </div>
        </SectionCard>

        <div style={{ height: 16 }} />
      </div>

      {/* Place order */}
      <div style={{ padding: "12px 16px", background: "white", borderTop: "0.5px solid #e5e7eb" }}>
        <button
          onClick={() => {
  if (items.length === 0) return;

  fetch("http://localhost:5000/order", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      items: cart,
      total: total
    })
  })
  .then(res => res.json())
  .then(() => {
    const earnedPoints = Math.floor(total / 10) + 10;

    setPoints(prev => prev + earnedPoints);   // ✅ THIS IS THE FIX
    setOrdered(true);
})
.catch(err => console.error(err));
}}
          style={{ width: "100%", background: items.length > 0 ? BRAND : "#d1d5db",
            color: "white", border: "none", borderRadius: 12, padding: 14,
            fontSize: 15, fontWeight: 500, cursor: items.length > 0 ? "pointer" : "not-allowed",
            display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span>Place order</span>
          <span>₹{total}</span>
        </button>
      </div>
    </div>
  );
}

function SectionCard({ title, action, onAction, children }) {
  return (
    <div style={{ margin: "0 16px 12px", background: "white", border: "0.5px solid #e5e7eb",
      borderRadius: 12, overflow: "hidden" }}>
      <div style={{ padding: "13px 16px", borderBottom: "0.5px solid #e5e7eb",
        display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 14, fontWeight: 500 }}>{title}</span>
        {action && (
          <span onClick={onAction} style={{ fontSize: 12, color: BRAND, cursor: "pointer", fontWeight: 500 }}>{action}</span>
        )}
      </div>
      {children}
    </div>
  );
}

// ─── ROOT APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen]       = useState("home");   // home | search | pdp | checkout
  const [cart, setCart]           = useState({});
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [searchCategory, setSearchCategory]   = useState(null);

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]); 

  const [points, setPoints] = useState(0);
  const [redeemedPoints, setRedeemedPoints] = useState(0);

  const [location, setLocation] = useState("Koregaon Park, Pune");
  const [showLocationModal, setShowLocationModal] = useState(false);

  useEffect(() => {
    fetch("http://localhost:5000/products")
        .then(res => res.json())
        .then(data => setProducts(data))
        .catch(err => console.error(err));
}, []);
  useEffect(() => {
    fetch("http://localhost:5000/orders")
      .then(res => res.json())
      .then(data => setOrders(data));
  }, []);

  // ✅ 🔥 PUT BUY AGAIN FUNCTION RIGHT HERE
  const getBuyAgainProducts = () => {
    const productMap = {};

    orders.forEach(order => {
      Object.entries(order.items).forEach(([id, qty]) => {
        productMap[id] = (productMap[id] || 0) + qty;
      });
    });

    return Object.keys(productMap)
      .map(id => products.find(p => p.id === +id))
      .filter(Boolean)
      .slice(0, 6);
  };


  const addToCart = (id) =>
    setCart(c => ({ ...c, [id]: (c[id] || 0) + 1 }));

  const removeFromCart = (id) =>
    setCart(c => {
      const next = { ...c };
      if (next[id] > 1) next[id]--;
      else delete next[id];
      return next;
    });

  const openProduct = (p) => {
    setSelectedProduct(p);
    setScreen("pdp");
  };

  const openCategory = (cat) => {
    setSearchCategory(cat);
    setScreen("search");
  };

  const goHome = () => {
    setSearchCategory(null);
    setScreen("home");
  };

  const handleOrderPlaced = () => {
    setCart({});
    goHome();
  };

  return (
    <div style={{ maxWidth: 420, margin: "0 auto", background: "white",
      minHeight: "100vh", display: "flex", flexDirection: "column",
      fontFamily: "system-ui, -apple-system, sans-serif" }}>

      {screen === "home" && (
        <HomeScreen
          products={products}
          buyAgain={getBuyAgainProducts()}
          cart={cart}
          onAdd={addToCart}
          onRemove={removeFromCart}
          location={location}
          openLocation={() => setShowLocationModal(true)}
          points={points}
          onOpenProduct={openProduct}
          onSearch={() => { setSearchCategory(null); setScreen("search"); }}
          onCategory={openCategory}
          onCheckout={() => setScreen("checkout")}
        />
      )}

      {screen === "search" && (
        <SearchScreen
          products={products}
          cart={cart}
          onAdd={addToCart}
          onRemove={removeFromCart}
          onOpenProduct={openProduct}
          onBack={goHome}
          onCheckout={() => setScreen("checkout")}
          initialCategory={searchCategory}
        />
      )}

      {screen === "pdp" && (
        <PDPScreen
          product={selectedProduct}
          cart={cart}
          onAdd={addToCart}
          onRemove={removeFromCart}
          onBack={() => setScreen("search")}
          onCheckout={() => setScreen("checkout")}
        />
      )}

      {screen === "checkout" && (
        <CheckoutScreen
          products={products}
          cart={cart}
          setPoints={setPoints}
          points={points}
          redeemedPoints={redeemedPoints}
          setRedeemedPoints={setRedeemedPoints}
          onAdd={addToCart}
          onRemove={removeFromCart}
          onBack={() => setScreen(selectedProduct ? "pdp" : "search")}
          onOrderPlaced={handleOrderPlaced}
        />
      )}
    </div>
  );
}
