import { useEffect, useState } from "react";
import API from "../services/api";

// ✅ UI-only products (defined OUTSIDE component)
const extraProducts = [
  { _id: "ui-1", name: "Headphones", price: 3000 },
  { _id: "ui-2", name: "Keyboard", price: 2500 },
  { _id: "ui-3", name: "Mouse", price: 1200 },
  { _id: "ui-4", name: "Smartphone", price: 20000 },
  { _id: "ui-5", name: "Speaker", price: 4500 },
];

export default function UserDashboard() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProducts();
  }, []); // ✅ no missing dependency now

  const loadProducts = async () => {
    try {
      const res = await API.get("/products");

      // ✅ merge backend + UI products
      setProducts([...res.data, ...extraProducts]);
    } catch (err) {
      alert("Session expired. Please login again.");
      localStorage.clear();
      window.location.href = "/";
    } finally {
      setLoading(false);
    }
  };

  const buyProduct = async (product) => {
    try {
      await API.post("/orders", {
        product: product.name,
        amount: product.price,
      });
      alert(`✅ ${product.name} purchased successfully`);
    } catch {
      alert("❌ Failed to place order");
    }
  };

  if (loading) {
    return <p style={{ padding: "2rem" }}>Loading products...</p>;
  }

  return (
    <div className="container">
      <h2>🛒 Shop Products</h2>

      <div className="grid">
        {products.map((p) => (
          <div className="card" key={p._id}>
            <h3>{p.name}</h3>
            <p>₹{p.price}</p>
            <button onClick={() => buyProduct(p)}>Buy Now</button>
          </div>
        ))}
      </div>
    </div>
  );
}
