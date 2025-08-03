import React, { useState } from "react";
import CartPage from "./pages/CartPage";
import BillingPage from "./pages/BillingPage";
import ItemManager from "./pages/ItemManager";
import NavBar from "./components/NavBar";
import { fetchItems } from "./api/api";
import { useEffect } from "react";

function normalizePrice(item) {
  const price = Number(item.pricePerUnit ?? item.price ?? item.priceperunit);
  return isNaN(price) ? 0 : price;
}


function App() {
  const [page, setPage] = useState("cart");
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch items from API on mount
  useEffect(() => {
    setLoading(true);
    fetchItems()
      .then(items => {
        setCart(
          Array.isArray(items)
            ? items.map(item => ({
                ...item,
                pricePerUnit: normalizePrice(item),
                quantity: 0,
                selected: false,
              }))
            : []
        );
        setLoading(false);
      })
      .catch(err => {
        setError("Failed to load items");
        setLoading(false);
      });
  }, []);

  const handleNewOrder = () => {
    setLoading(true);
    fetchItems()
      .then(items => {
        setCart(
          Array.isArray(items)
            ? items.map(item => ({
                ...item,
                pricePerUnit: normalizePrice(item),
                quantity: 0,
                selected: false,
              }))
            : []
        );
        setLoading(false);
        setPage("cart");
      })
      .catch(err => {
        setError("Failed to load items");
        setLoading(false);
      });
  };

  if (loading) {
    return <div style={{ textAlign: "center", marginTop: 40 }}>Loading items...</div>;
  }
  if (error) {
    return <div style={{ color: "red", textAlign: "center", marginTop: 40 }}>{error}</div>;
  }
  return (
    <div className="app-container" style={{ maxWidth: 600, margin: "0 auto", padding: 8 }}>
      <NavBar current={page} onNavigate={setPage} onNewOrder={handleNewOrder} />
      <div style={{ marginTop: 16 }}>
        {page === "cart" && <CartPage cart={Array.isArray(cart) ? cart : []} setCart={setCart} onNext={() => setPage('billing')} onNewOrder={handleNewOrder} />}
        {page === "billing" && <BillingPage cart={Array.isArray(cart) ? cart : []} setCart={setCart} />}
        {page === "items" && <ItemManager />}
      </div>
    </div>
  );
}

export default App;
