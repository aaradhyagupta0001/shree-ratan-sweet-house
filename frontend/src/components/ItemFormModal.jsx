import React, { useState, useRef } from "react";

function resizeImage(file, maxSize = 600) {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    const reader = new FileReader();
    reader.onload = (e) => {
      img.onload = () => {
        let { width, height } = img;
        if (width > maxSize || height > maxSize) {
          if (width > height) {
            height = Math.round((height * maxSize) / width);
            width = maxSize;
          } else {
            width = Math.round((width * maxSize) / height);
            height = maxSize;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob((blob) => {
          if (blob) {
            resolve(new File([blob], file.name, { type: file.type }));
          } else {
            reject(new Error("Image resize failed"));
          }
        }, file.type, 0.85);
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function ItemFormModal({ open, onClose, onSubmit, item }) {
  const PLACEHOLDER = "/items/placeholder.jpg";
  const [form, setForm] = useState({
    name: item?.name || "",
    pricePerUnit: item ? String(item.pricePerUnit ?? "") : "",
    unit: item?.unit || "",
    image: null,
  });
  const [errors, setErrors] = useState({});
  const [imgPreview, setImgPreview] = useState(item?.image && item.image !== "" ? item.image : PLACEHOLDER);
  const [resized, setResized] = useState(false);
  const fileInput = useRef();

  if (!open) return null;

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = "Name is required";
    if (form.name.length > 50) errs.name = "Name must be under 50 characters";
    if (!form.pricePerUnit || isNaN(form.pricePerUnit) || Number(form.pricePerUnit) <= 0) {
      errs.pricePerUnit = "Valid price required (greater than 0)";
    } else if (Number(form.pricePerUnit) > 100000) {
      errs.pricePerUnit = "Price too high (max 100000)";
    }
    if (!form.unit.trim()) errs.unit = "Unit is required";
    if (form.unit.length > 20) errs.unit = "Unit must be under 20 characters";
    // Image is now optional
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleRemoveImage = () => {
    setForm((f) => ({ ...f, image: null }));
    setImgPreview(PLACEHOLDER);
    setResized(false);
    if (fileInput.current) fileInput.current.value = "";
  };

  const handleFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErrors((err) => ({ ...err, image: "Only image files allowed" }));
      return;
    }
    if (file.size > 600 * 1024) {
      // Resize
      try {
        const resizedFile = await resizeImage(file, 600);
        setForm((f) => ({ ...f, image: resizedFile }));
        setImgPreview(URL.createObjectURL(resizedFile));
        setResized(true);
        setErrors((err) => ({ ...err, image: undefined }));
      } catch {
        setErrors((err) => ({ ...err, image: "Image resize failed" }));
      }
    } else {
      setForm((f) => ({ ...f, image: file }));
      setImgPreview(URL.createObjectURL(file));
      setResized(false);
      setErrors((err) => ({ ...err, image: undefined }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length) return;
    
    const submitForm = { ...form };
    
    // Handle image field properly
    if (form.image === null) {
      // User has explicitly removed the image or no image was selected
      submitForm.image = ""; // Send empty string to indicate removal
    }
    // If form.image is a File object, it will be handled by FormData
    // If form.image is undefined, don't include image field (keep existing)
    
    // Ensure pricePerUnit is a number and not null/empty
    let price = form.pricePerUnit;
    if (typeof price === 'string') price = price.trim();
    if (price === "" || price === null || typeof price === 'undefined') {
      submitForm.pricePerUnit = 0; // fallback, but validation should prevent this
    } else {
      const num = Number(price);
      submitForm.pricePerUnit = isNaN(num) ? 0 : num;
    }
    onSubmit(submitForm);
  };

  return (
    <div className="modal" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: '#0008', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
      <div style={{ background: '#fff', padding: 24, borderRadius: 8, minWidth: 320, maxWidth: 400, width: '100%' }}>
        <h2>{item ? 'Edit Item' : 'Add Item'}</h2>
        <form onSubmit={handleSubmit} autoComplete="off">
          <div style={{ marginBottom: 12 }}>
            <label htmlFor="item-name">Name</label><br />
            <input
              id="item-name"
              name="name"
              value={form.name}
              onChange={handleChange}
              style={{ width: '100%' }}
              placeholder="e.g. Samosa, Gulab Jamun"
              maxLength={50}
              required
              autoFocus
            />
            {errors.name && <div style={{ color: 'red', fontSize: 13 }}>{errors.name}</div>}
          </div>
          <div style={{ marginBottom: 12 }}>
            <label htmlFor="item-price">Price per Unit</label><br />
            <input
              id="item-price"
              name="pricePerUnit"
              value={form.pricePerUnit}
              onChange={handleChange}
              type="number"
              min="0.01"
              step="0.01"
              style={{ width: '100%' }}
              placeholder="e.g. 10, 15, 800"
              max={100000}
              required
            />
            {errors.pricePerUnit && <div style={{ color: 'red', fontSize: 13 }}>{errors.pricePerUnit}</div>}
          </div>
          <div style={{ marginBottom: 12 }}>
            <label htmlFor="item-unit">Unit</label><br />
            <select
              id="item-unit"
              name="unit"
              value={form.unit}
              onChange={handleChange}
              style={{ width: '100%' }}
              required
            >
              <option value="" disabled>Select unit</option>
              <option value="piece">piece</option>
              <option value="kg">kg</option>
              <option value="packet">packet</option>
            </select>
            {errors.unit && <div style={{ color: 'red', fontSize: 13 }}>{errors.unit}</div>}
          </div>
          <div style={{ marginBottom: 12 }}>
            <label htmlFor="item-image">Image</label><br />
            <input
              id="item-image"
              name="image"
              type="file"
              accept="image/*"
              ref={fileInput}
              onChange={handleFile}
              style={{ display: 'inline-block', marginRight: 8 }}
            />
            {imgPreview && (
              <span style={{ display: 'inline-block', verticalAlign: 'middle' }}>
                <img src={imgPreview} alt="preview" style={{ maxWidth: 80, maxHeight: 80, display: 'block', marginTop: 8, borderRadius: 6 }} />
                {imgPreview !== PLACEHOLDER && (
                  <button type="button" onClick={handleRemoveImage} style={{ display: 'block', margin: '4px auto 0', background: '#eee', color: '#d32f2f', border: '1px solid #d32f2f', borderRadius: 6, padding: '2px 8px', fontSize: 12 }}>Remove</button>
                )}
              </span>
            )}
            {resized && <div style={{ color: '#1976d2', fontSize: 12 }}>Image was resized for upload</div>}
            {errors.image && <div style={{ color: 'red', fontSize: 13 }}>{errors.image}</div>}
          </div>
          <div style={{ marginTop: 16, display: 'flex', gap: 8 }}>
            <button type="submit" style={{ flex: 1, background: '#1976d2', color: '#fff', border: 'none', borderRadius: 6, padding: 10 }}>Save</button>
            <button type="button" onClick={onClose} style={{ flex: 1, background: '#eee', color: '#1976d2', border: '1px solid #1976d2', borderRadius: 6, padding: 10 }}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}
