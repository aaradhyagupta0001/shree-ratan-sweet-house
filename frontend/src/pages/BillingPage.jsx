// src/pages/BillingPage.jsx
import React, { useState } from 'react';
import itemsData from '../data/items'; // We'll create this next
import './BillingPage.css';

const BillingPage = () => {
  const [cart, setCart] = useState([]);
  const [quantities, setQuantities] = useState({});

  const handleQuantityChange = (id, value) => {
    const qty = parseFloat(value);
    if (!isNaN(qty) && qty >= 0) {
      setQuantities({ ...quantities, [id]: qty });
    }
  };

  const handleCheckboxChange = (item) => {
    if (cart.find((i) => i.id === item.id)) {
      setCart(cart.filter((i) => i.id !== item.id));
    } else {
      setCart([...cart, item]);
    }
  };

  const calculateTotal = () => {
    return cart.reduce((total, item) => {
      const qty = quantities[item.id] || 1;
      return total + item.price * qty;
    }, 0).toFixed(2);
  };

  return (
    <div className="billing-page">
      <h1>🧾 Shree Ratan Sweet House Billing</h1>
      <div className="item-list">
        {itemsData.map((item) => (
          <div key={item.id} className="item">
            <input
              type="checkbox"
              onChange={() => handleCheckboxChange(item)}
              checked={cart.some((i) => i.id === item.id)}
            />
            <img src={item.image} alt={item.name} />
            <div className="details">
              <p>{item.name}</p>
              <p>₹{item.price}/kg</p>
              <input
                type="number"
                step="0.05"
                min="0"
                value={quantities[item.id] || 1}
                onChange={(e) => handleQuantityChange(item.id, e.target.value)}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="total">
        Total: ₹{calculateTotal()}
      </div>

      {/* ✅ Next: Add Checkout Buttons (Cash / UPI) */}
    </div>
  );
};

export default BillingPage;
