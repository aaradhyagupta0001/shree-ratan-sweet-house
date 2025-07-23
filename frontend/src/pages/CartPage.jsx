// src/pages/CartPage.jsx
import React, { useState } from "react";

const initialItems = [
  {
    id: 1,
    name: "Samosa",
    price: 10,
    unit: "piece",
    image: "/images/samosa.jpg",
  },
  {
    id: 2,
    name: "Gujiya",
    price: 15,
    unit: "piece",
    image: "/images/gujiya.jpg",
  },
  {
    id: 3,
    name: "Kaju Katli",
    price: 800,
    unit: "kg",
    image: "/images/kaju.jpg",
  },
  {
    id: 4,
    name: "Namkeen",
    price: 200,
    unit: "kg",
    image: "/images/namkeen.jpg",
  },
  {
    id: 5,
    name: "Rasgulla",
    price: 20,
    unit: "piece",
    image: "/images/rasgulla.jpg",
  }
];

const CartPage = () => {
  const [items, setItems] = useState(
    initialItems.map((item) => ({ ...item, quantity: 1, selected: false }))
  );

  const handleCheckboxChange = (id) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, selected: !item.selected } : item
      )
    );
  };

  const handleQuantityChange = (id, value) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.max(0, value) }
          : item
      )
    );
  };

  const increaseQty = (id) => {
    handleQuantityChange(
      id,
      items.find((item) => item.id === id).quantity + 1
    );
  };

  const decreaseQty = (id) => {
    handleQuantityChange(
      id,
      items.find((item) => item.id === id).quantity - 1
    );
  };

  const total = items
    .filter((item) => item.selected)
    .reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div style={{ padding: "20px" }}>
      <h1>🛒 Shree Ratan Sweet House</h1>
      {items.map((item) => (
        <div
          key={item.id}
          style={{
            border: "1px solid #ddd",
            marginBottom: "10px",
            padding: "10px",
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <input
            type="checkbox"
            checked={item.selected}
            onChange={() => handleCheckboxChange(item.id)}
          />
          <img
            src={item.image}
            alt={item.name}
            width={60}
            height={60}
            style={{ borderRadius: "10px" }}
          />
          <div style={{ flex: 1 }}>
            <h3>{item.name}</h3>
            <p>₹{item.price} per {item.unit}</p>
          </div>
          <div>
            <button onClick={() => decreaseQty(item.id)}>-</button>
            <input
              type="number"
              value={item.quantity}
              onChange={(e) => handleQuantityChange(item.id, +e.target.value)}
              style={{ width: "50px", textAlign: "center" }}
            />
            <button onClick={() => increaseQty(item.id)}>+</button>
          </div>
          <div>
            ₹{item.price * item.quantity}
          </div>
        </div>
      ))}
      <h2>Total: ₹{total}</h2>
    </div>
  );
};

export default CartPage;
