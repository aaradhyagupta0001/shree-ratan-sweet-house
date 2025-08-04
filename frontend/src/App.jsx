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
  const [items, setItems] = useState([]); // All item data from API
  const [cart, setCart] = useState({}); // { [itemId]: { quantity, selected } }
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch items from API on mount
  useEffect(() => {
    setLoading(true);
    fetchItems()
      .then(apiItems => {
        setItems(Array.isArray(apiItems) ? apiItems.map(item => ({ ...item, pricePerUnit: Number(item.pricePerUnit) })) : []);
        // Reset cart to empty
        setCart({});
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
      .then(apiItems => {
        setItems(Array.isArray(apiItems) ? apiItems.map(item => ({ ...item, pricePerUnit: Number(item.pricePerUnit) })) : []);
        setCart({});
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
  // Handler to refresh items from backend (pass to ItemManager)
  const refreshItems = async () => {
    setLoading(true);
    try {
      const apiItems = await fetchItems();
      setItems(Array.isArray(apiItems) ? apiItems.map(item => ({ ...item, pricePerUnit: Number(item.pricePerUnit) })) : []);
    } catch (err) {
      setError("Failed to load items");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container" style={{ maxWidth: 600, margin: "0 auto", padding: 8 }}>
      <NavBar current={page} onNavigate={setPage} onNewOrder={handleNewOrder} />
      <div style={{ flex: 1, marginTop: 16, display: 'flex', flexDirection: 'column' }}>
        {page === "cart" && <CartPage items={items} cart={cart} setCart={setCart} onNext={() => setPage('billing')} onNewOrder={handleNewOrder} />}
        {page === "billing" && <BillingPage items={items} cart={cart} setCart={setCart} />}
        {page === "items" && <ItemManager onItemsChanged={refreshItems} />}
      </div>
    </div>
  );
}

export default App;
