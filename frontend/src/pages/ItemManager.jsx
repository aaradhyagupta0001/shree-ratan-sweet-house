import React, { useState, useEffect } from "react";
import ItemList from "../components/ItemList";
import ItemFormModal from "../components/ItemFormModal";
import ItemDetailModal from "../components/ItemDetailModal";
import { fetchItems, createItem, updateItem, deleteItem } from "../api/api";

export default function ItemManager({ onItemsChanged }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [showDetail, setShowDetail] = useState(false);
  const [detailItem, setDetailItem] = useState(null);

  useEffect(() => {
    setLoading(true);
    fetchItems()
      .then(setItems)
      .catch(() => setError("Failed to load items"))
      .finally(() => setLoading(false));
  }, []);

  const handleAdd = () => {
    setEditingItem(null);
    setShowForm(true);
  };
  const handleEdit = (item) => {
    setEditingItem(item);
    setShowForm(true);
  };
  const handleDelete = async (item) => {
    if (!window.confirm(`Delete ${item.name}?`)) return;
    await deleteItem(item.id);
    setItems((items) => items.filter((i) => i.id !== item.id));
    if (onItemsChanged) onItemsChanged();
  };
  const handleFormSubmit = async (form) => {
    setError("");
    try {
      if (editingItem) {
        const updated = await updateItem(editingItem.id, form);
        setItems((items) => items.map((i) => (i.id === updated.id ? updated : i)));
      } else {
        const created = await createItem(form);
        setItems((items) => [...items, created]);
      }
      setShowForm(false);
      if (onItemsChanged) onItemsChanged();
    } catch (err) {
      setError(err?.message || "Failed to save item. Please check your input and try again.");
    }
  };
  const handleDetail = (item) => {
    setDetailItem(item);
    setShowDetail(true);
  };
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <h1 style={{ fontSize: 22 }}>Manage Items</h1>
        <button onClick={handleAdd} style={{ background: "#1976d2", color: "#fff", border: "none", borderRadius: 6, padding: "8px 16px" }}>Add Item</button>
      </div>
      {loading ? (
        <div>Loading...</div>
      ) : error ? (
        <div style={{ color: "red" }}>{error}</div>
      ) : (
        <ItemList items={items} onEdit={handleEdit} onDelete={handleDelete} onView={handleDetail} />
      )}
      {showForm && (
        <ItemFormModal open={showForm} onClose={() => setShowForm(false)} onSubmit={handleFormSubmit} item={editingItem} />
      )}
      {showDetail && (
        <ItemDetailModal open={showDetail} onClose={() => setShowDetail(false)} item={detailItem} />
      )}
    </div>
  );
}
