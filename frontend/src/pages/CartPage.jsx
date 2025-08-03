  // Dedicated image error handler to set placeholder image
  const handleImageError = (e) => {
    e.target.onerror = null;
    e.target.src = '/items/placeholder.jpg';
  };
// src/pages/CartPage.jsx
import React, { useState, useEffect } from "react";
import { fetchItems } from "../api/api";

// ...existing code...

const CartPage = () => {
  const [items, setItems] = useState(
    []
  );
  useEffect(() => {
    fetchItems()
      .then((data) => {
        console.log('Fetched items from API:', data);
        const mapped = data.map((item) => {
          // Normalize price and image path for frontend static serving
          const priceRaw = Number(item.priceperunit ?? item.pricePerUnit ?? item.price);
          const price = isNaN(priceRaw) ? 0 : priceRaw;
          let imagePath = item.image;
          if (imagePath && !imagePath.startsWith('/items/')) {
            // Remove any leading slashes or directories
            const fileName = imagePath.split('/').pop();
            imagePath = `/items/${fileName}`;
          }
          return {
            ...item,
            pricePerUnit: price,
            image: imagePath,
            quantity: 1,
            selected: false,
          };
        });
        setItems(mapped);
      })
      .catch((err) => {
        // Optionally handle error (e.g., show notification)
        setItems([]);
      });
  }, []);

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
    const item = items.find((item) => item.id === id);
    if (!item) return;
    handleQuantityChange(id, item.quantity + 1);
  };

  const decreaseQty = (id) => {
    const item = items.find((item) => item.id === id);
    if (!item) return;
    handleQuantityChange(id, item.quantity - 1);
  };

  const total = items
    .filter((item) => item.selected)
    .reduce((sum, item) => sum + item.pricePerUnit * item.quantity, 0);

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
            onError={handleImageError}
          />
          <div style={{ flex: 1 }}>
            <h3>{item.name}</h3>
            <p>₹{item.pricePerUnit} per {item.unit}</p>
          </div>
          <div>
            <button onClick={() => decreaseQty(item.id)}>-</button>
            <input
              type="number"
              value={item.quantity}
              min={item.unit === "kg" || item.unit === "litter" ? 0.01 : 1}
              step={item.unit === "kg" || item.unit === "litter" ? 0.01 : 1}
              onChange={(e) => handleQuantityChange(
                item.id,
                item.unit === "kg" || item.unit === "litter"
                  ? parseFloat(e.target.value)
                  : parseInt(e.target.value)
              )}
              style={{ width: "50px", textAlign: "center" }}
            />
            <button onClick={() => increaseQty(item.id)}>+</button>
          </div>
          <div>
            ₹{item.pricePerUnit * item.quantity}
          </div>
        </div>
      ))}
      <h2>Total: ₹{total}</h2>
    </div>
  );
};

export default CartPage;
