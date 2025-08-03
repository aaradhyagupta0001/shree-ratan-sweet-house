import React from "react";

export default function ItemDetailModal({ open, item, onClose }) {
  if (!open || !item) return null;
  return (
    <div className="modal" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: '#0008', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
      <div style={{ background: '#fff', padding: 24, borderRadius: 8, minWidth: 320 }}>
        <h2>Item Details</h2>
        <div><strong>Name:</strong> {item.name}</div>
        <div><strong>Unit:</strong> {item.unit}</div>
        <div><strong>Price:</strong> ₹{item.pricePerUnit}</div>
        <div style={{ marginTop: 16 }}>
          <button onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
