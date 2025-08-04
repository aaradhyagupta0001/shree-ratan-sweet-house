
import React from "react";

const BillingPage = ({ items, cart, setCart }) => {
  // Per-item error state
  const [errorMap, setErrorMap] = React.useState({});

  // Join items and cart: only selected items with quantity > 0
  const itemsInBill = items
    .filter(item => {
      const cartEntry = cart[item.id];
      return cartEntry && cartEntry.selected && parseFloat(cartEntry.quantity) > 0;
    })
    .map(item => ({
      ...item,
      quantity: cart[item.id]?.quantity || 0,
      selected: cart[item.id]?.selected || false
    }));

  const handleQuantityChange = (id, value) => {
    setCart(prev => {
      const item = items.find(i => i.id === id);
      if (!item) return prev;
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
      return {
        ...prev,
        [id]: {
          ...prev[id],
          quantity: newQty,
        },
      };
    });
  };

  const dismissError = (id) => {
    setErrorMap((prevMap) => {
      const newMap = { ...prevMap };
      delete newMap[id];
      return newMap;
    });
  };

  const handleRemove = (id) => {
    setCart(prev => ({
      ...prev,
      [id]: { ...prev[id], quantity: 0, selected: false },
    }));
    dismissError(id);
  };

  return (
    <div className="p-4 bg-[#fff7e6] min-h-screen">
      <h1 className="text-3xl font-bold mb-4 text-center">🧾 Billing Page</h1>

      {itemsInBill.length > 0 ? (
        <>
          <div className="flex flex-col items-center">
            <table className="min-w-full bg-white rounded shadow-md">
              <thead>
                <tr>
                  <th className="px-2 py-1">Item</th>
                  <th className="px-2 py-1">Unit Price</th>
                  <th className="px-2 py-1">Unit</th>
                  <th className="px-2 py-1">Qty</th>
                  <th className="px-2 py-1">Subtotal</th>
                  <th className="px-2 py-1">Remove</th>
                </tr>
              </thead>
              <tbody>
                {itemsInBill.map((item) => (
                  <React.Fragment key={item.id}>
                  <tr className="border-t">
                    <td className="px-2 py-1 text-sm">{item.name}</td>
                    <td className="px-2 py-1 text-sm">₹{item.pricePerUnit}</td>
                    <td className="px-2 py-1 text-sm">{item.unit}</td>
                    <td className="px-2 py-1">
                      <input
                        type="number"
                        min={0}
                        step={item.unit === "piece" ? 1 : 0.01}
                        className="border rounded px-1 py-0.5 w-16 text-sm"
                        value={item.quantity}
                        onChange={(e) => handleQuantityChange(item.id, e.target.value)}
                      />
                    </td>
                    <td className="px-2 py-1 text-sm">₹{(parseFloat(item.quantity) * item.pricePerUnit || 0).toFixed(2)}</td>
                    <td className="px-2 py-1">
                      <button
                        className="text-red-600 hover:underline text-xs"
                        onClick={() => handleRemove(item.id)}
                      >Remove</button>
                    </td>
                  </tr>
                  {errorMap[item.id] && (
                    <tr>
                      <td colSpan={6}>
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
                      </td>
                    </tr>
                  )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>

          <div className="text-center mt-6 text-2xl font-bold">
            Total: ₹{itemsInBill.reduce((total, item) => {
              const qty = parseFloat(item.quantity);
              return total + (isNaN(qty) ? 0 : item.pricePerUnit * qty);
            }, 0).toFixed(2)}
          </div>

          <div className="flex justify-center mt-4">
            <button
              className="bg-green-600 hover:bg-green-700 text-white font-semibold px-6 py-2 rounded shadow"
              disabled={itemsInBill.length === 0}
            >
              Proceed to Pay
            </button>
          </div>
        </>
      ) : (
        <div className="text-center text-gray-500 text-lg mt-16">No items in cart.</div>
      )}
    </div>
  );
};

export default BillingPage;
