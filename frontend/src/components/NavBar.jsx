import React from "react";

export default function NavBar({ current, onNavigate, onNewOrder }) {
  return (
    <nav className="navbar" style={{
      display: 'flex',
      justifyContent: 'space-around',
      background: '#222',
      borderRadius: 8,
      boxShadow: '0 1px 4px #0002',
      padding: 8,
      position: 'sticky',
      top: 0,
      zIndex: 10
    }}>
      <button className={current === "cart" ? "active" : ""} style={navBtnStyle(current === "cart")}
        onClick={() => onNavigate("cart")}>Cart</button>
      <button className={current === "billing" ? "active" : ""} style={navBtnStyle(current === "billing")}
        onClick={() => onNavigate("billing")}>Bill</button>
      <button className={current === "items" ? "active" : ""} style={navBtnStyle(current === "items")}
        onClick={() => onNavigate("items")}>Items</button>
      <button style={{ ...navBtnStyle(false), color: '#d32f2f', fontWeight: 600 }} onClick={onNewOrder}>New Order</button>
      <style>{`
        .navbar button { flex: 1; background: none; border: none; padding: 12px 0; font-size: 1.1em; color: #eee; }
        .navbar button.active { color: #ffd600; font-weight: bold; border-bottom: 2px solid #ffd600; }
        @media (max-width: 600px) {
          .navbar { padding: 2vw; }
          .navbar button { font-size: 1em; padding: 10px 0; }
        }
      `}</style>
    </nav>
  );
}

function navBtnStyle(active) {
  return {
    color: active ? '#ffd600' : '#eee',
    fontWeight: active ? 700 : 400,
    borderBottom: active ? '2px solid #ffd600' : 'none',
    background: 'none',
    border: 'none',
    flex: 1,
    padding: '12px 0',
    fontSize: '1.1em',
    outline: 'none',
    cursor: 'pointer',
  };
}
