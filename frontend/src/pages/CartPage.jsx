
import React from "react";
// Dedicated image error handler to set placeholder image
const handleImageError = (e) => {
  e.target.onerror = null;
  e.target.src = '/items/placeholder.jpg';
};


const CartPage = ({ items, cart, setCart }) => {
  // Per-item error state
  const [errorMap, setErrorMap] = React.useState({});

  // Join items and cart for display
  const cartItems = items.map(item => ({
    ...item,
    quantity: cart[item.id]?.quantity || 0,
    selected: cart[item.id]?.selected || false
  }));

  const handleCheckboxChange = (id) => {
    setCart(prev => ({
      ...prev,
      [id]: {
        ...prev[id],
        selected: !prev[id]?.selected,
        quantity: prev[id]?.quantity || 0,
      },
    }));
  };

  const handleQuantityChange = (id, value) => {
    const item = items.find(i => i.id === id);
    if (!item) return;
    let newQty = value;
    let error = "";
    if (item.unit === 'piece') {
      newQty = parseInt(newQty);
    } else {
      newQty = parseFloat(newQty);
    }
    if (isNaN(newQty) || newQty === undefined || newQty === null || newQty < 0) {
      error = `Invalid quantity for ${item.name}. Reset to 0.`;
      newQty = 0;
    }
    if (item.unit === 'piece') {
      newQty = Math.floor(newQty);
    }
    setErrorMap((prevMap) => ({ ...prevMap, [id]: error }));
    setCart(prev => ({
      ...prev,
      [id]: {
        ...prev[id],
        quantity: newQty,
        selected: prev[id]?.selected || false,
      },
    }));
  };

  const dismissError = (id) => {
    setErrorMap((prevMap) => {
      const newMap = { ...prevMap };
      delete newMap[id];
      return newMap;
    });
  };


  const increaseQty = (id) => {
    const item = items.find(i => i.id === id);
    if (!item) return;
    let newQty = cart[id]?.quantity || 0;
    if (item.unit === 'piece') {
      newQty = parseInt(newQty) || 0;
      handleQuantityChange(id, newQty + 1);
    } else {
      newQty = parseFloat(newQty) || 0;
      handleQuantityChange(id, (newQty + 0.01).toFixed(2));
    }
  };

  const decreaseQty = (id) => {
    const item = items.find(i => i.id === id);
    if (!item) return;
    let newQty = cart[id]?.quantity || 0;
    if (item.unit === 'piece') {
      newQty = parseInt(newQty) || 0;
      handleQuantityChange(id, Math.max(0, newQty - 1));
    } else {
      newQty = parseFloat(newQty) || 0;
      handleQuantityChange(id, Math.max(0, (newQty - 0.01)).toFixed(2));
    }
  };


  const total = cartItems
    .filter((item) => item.selected)
    .reduce((sum, item) => sum + item.pricePerUnit * item.quantity, 0);

  // Next and New Order button handlers (to be passed from App if navigation needed)
  // For now, just placeholders
  const handleNext = () => {
    // This should trigger navigation to billing page
    // You may want to lift navigation to App and pass setPage as prop
    window.dispatchEvent(new CustomEvent('cart-next'));
  };
  const handleNewOrder = () => {
    window.dispatchEvent(new CustomEvent('cart-new-order'));
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>🛒 Shree Ratan Sweet House</h1>
      {cartItems.map((item) => (
        <div
          key={item.id}
          style={{
            border: "1px solid #ddd",
            marginBottom: "10px",
            padding: "10px",
            display: "flex",
            alignItems: "center",
            gap: "10px",
            position: 'relative',
            flexDirection: 'column',
          }}
        >
          <div style={{ display: 'flex', width: '100%', alignItems: 'center', gap: '10px' }}>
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
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = '/items/placeholder.jpg';
              }}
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
                min={0}
                step={item.unit === "piece" ? 1 : 0.01}
                onChange={(e) => handleQuantityChange(item.id, e.target.value)}
                style={{ width: "50px", textAlign: "center" }}
              />
              <button onClick={() => increaseQty(item.id)}>+</button>
            </div>
            <div>
              ₹{item.pricePerUnit * item.quantity}
            </div>
          </div>
          {errorMap[item.id] && (
            <div style={{
              background: '#ffeaea',
              color: '#b71c1c',
              border: '1px solid #f44336',
              borderRadius: 6,
              padding: '6px 12px',
              marginTop: 6,
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: 14,
              boxSizing: 'border-box',
            }}>
              <span>{errorMap[item.id]}</span>
              <button onClick={() => dismissError(item.id)} style={{
                background: 'none',
                border: 'none',
                color: '#b71c1c',
                fontWeight: 'bold',
                fontSize: 16,
                cursor: 'pointer',
                marginLeft: 8,
                lineHeight: 1,
              }}>×</button>
            </div>
          )}
        </div>
      ))}
      <h2>Total: ₹{total}</h2>
      <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
        <button onClick={handleNext} style={{ background: '#ffd600', color: '#222', fontWeight: 600, padding: '8px 20px', borderRadius: 6, border: 'none', cursor: 'pointer' }}>Next</button>
        <button onClick={handleNewOrder} style={{ background: '#d32f2f', color: '#fff', fontWeight: 600, padding: '8px 20px', borderRadius: 6, border: 'none', cursor: 'pointer' }}>New Order</button>
      </div>
    </div>
  );
};

export default CartPage;
