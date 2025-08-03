import React, { useState } from "react";
import CartPage from "./pages/CartPage";
import BillingPage from "./pages/BillingPage";
import ItemManager from "./pages/ItemManager";
import NavBar from "./components/NavBar";
import itemsData from "./data/items";

function normalizePrice(item) {
  const price = Number(item.pricePerUnit ?? item.price ?? item.priceperunit);
  return isNaN(price) ? 0 : price;
}

function App() {
  const [page, setPage] = useState("cart");
  // Shared cart state: array of { ...item, quantity, selected }
  const [cart, setCart] = useState(
    itemsData.map(item => ({
      ...item,
      pricePerUnit: normalizePrice(item),
      quantity: 0,
      selected: false,
    }))
  );

  const handleNewOrder = () => {
    // Reset cart to initial state
    setCart(itemsData.map(item => ({
      ...item,
      pricePerUnit: normalizePrice(item),
      quantity: 0,
      selected: false,
    })));
    setPage("cart");
  };

  return (
    <div className="app-container" style={{ maxWidth: 600, margin: "0 auto", padding: 8 }}>
      <NavBar current={page} onNavigate={setPage} onNewOrder={handleNewOrder} />
      <div style={{ marginTop: 16 }}>
        {page === "cart" && <CartPage cart={cart} setCart={setCart} onNext={() => setPage('billing')} onNewOrder={handleNewOrder} />}
        {page === "billing" && <BillingPage cart={cart} setCart={setCart} />}
        {page === "items" && <ItemManager />}
      </div>
    </div>
  );
}

export default App;
