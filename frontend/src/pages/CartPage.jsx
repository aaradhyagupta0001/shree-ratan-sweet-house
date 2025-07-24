// src/pages/CartPage.jsx
import React, { useState } from "react";

const initialItems = [
  {
    id: 1,
    name: "Samosa",
    image: "https://img.freepik.com/premium-photo/indian-air-fryer-samosas-with-mint-chutney_1106454-154116.jpg",
    pricePerUnit: 10,
    unit: "piece",
  },
  {
    id: 2,
    name: "Gulab Jamun",
    image: "https://recipes.net/wp-content/uploads/2023/05/gulab-jamun-recipe_9fb159dc2674f395436a64666227c988-768x768.jpeg",
    pricePerUnit: 15,
    unit: "piece",
  },
  {
    id: 3,
    name: "Kaju Katli",
    image: "https://img.freepik.com/premium-photo/indian-kaju-katli-is-traditional-indian-diamond-shaped-sweet-mithai-made-made-using-cashew-past_718109-3.jpg?w=2000",
    pricePerUnit: 800, // per kg
    unit: "kg",
  },
  {
    id: 4,
    name: "Motichoor Ladoo",
    image: "https://maximakitchenware.com/cdn/shop/articles/111_1000x.jpg?v=1698754466",
    pricePerUnit: 600, // per kg
    unit: "kg",
  },
  {
    id: 5,
    name: "Dahi",
    image: "https://www.chezshuchi.com/images/homemade-dahi11.JPG",
    pricePerUnit: 160, // per kg
    unit: "kg",
  },
  {
    id: 6,
    name: "Aloo bhujia small packet",
    image: "https://cdn0.woolworths.media/content/wowproductimages/large/297036.jpg",
    pricePerUnit: 20,
    unit: "packet",
  },
  {
    id: 7,
    name: "Aloo bhujia Large Packet",
    image: "https://www.kroger.com/product/images/large/front/0890406323011",
    pricePerUnit: 40,
    unit: "packet",
  },
  {
    id: 8,
    name: "Peda",
    image: "https://www.cookclickndevour.com/wp-content/uploads/2018/05/peda-recipe-3.jpg",
    pricePerUnit: 500, // per kg
    unit: "kg",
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
