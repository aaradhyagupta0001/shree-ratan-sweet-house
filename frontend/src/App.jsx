import React, { useState } from "react";
import CartPage from "./pages/CartPage";
import BillingPage from "./pages/BillingPage";
import ItemManager from "./pages/ItemManager";
import NavBar from "./components/NavBar";

function App() {
  const [page, setPage] = useState("cart");
  const handleNewOrder = () => {
    // This will be wired to reset cart/bill state in next steps
    setPage("cart");
  };
  return (
    <div className="app-container" style={{ maxWidth: 600, margin: "0 auto", padding: 8 }}>
      <NavBar current={page} onNavigate={setPage} onNewOrder={handleNewOrder} />
      <div style={{ marginTop: 16 }}>
        {page === "cart" && <CartPage />}
        {page === "billing" && <BillingPage />}
        {page === "items" && <ItemManager />}
      </div>
    </div>
  );
}

export default App;
