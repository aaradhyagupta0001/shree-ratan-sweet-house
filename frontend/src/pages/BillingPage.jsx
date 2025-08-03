// Utility to normalize price values
function normalizePrice(item) {
  const price = Number(item.pricePerUnit ?? item.price ?? item.priceperunit);
  return isNaN(price) ? 0 : price;
}
// Import items
import items from "../data/items";

import { useState } from 'react';

const BillingPage = () => {
  const [cart, setCart] = useState(
    items.map(item => ({
      ...item,
      pricePerUnit: normalizePrice(item),
      quantity: ''
    }))
  );

  const handleQuantityChange = (index, value) => {
    const newCart = [...cart];
    newCart[index].quantity = value;
    setCart(newCart);
  };

  const calculateTotal = () => {
    return cart.reduce((total, item) => {
      const qty = parseFloat(item.quantity);
      return total + (isNaN(qty) ? 0 : item.pricePerUnit * qty);
    }, 0).toFixed(2);
  };

  return (
    <div className="p-4 bg-[#fff7e6] min-h-screen">
      <h1 className="text-3xl font-bold mb-4 text-center">🧾 Billing Page</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {cart.map((item, index) => (
          <div key={item.id} className="bg-white p-4 rounded-xl shadow-md">
            <img src={item.image} alt={item.name} className="h-32 w-full object-cover rounded-lg mb-2" />
            <h2 className="text-xl font-semibold">{item.name}</h2>
            <p className="text-gray-600">₹{item.pricePerUnit}/kg</p>

            <input
              type="number"
              step="0.01"
              placeholder="Quantity (e.g., 0.25)"
              className="mt-2 border p-1 w-full rounded"
              value={item.quantity}
              onChange={(e) => handleQuantityChange(index, e.target.value)}
            />
          </div>
        ))}
      </div>

      <div className="text-center mt-6 text-2xl font-bold">
        Total: ₹{calculateTotal()}
      </div>
    </div>
  );
};

export default BillingPage;
