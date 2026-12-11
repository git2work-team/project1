import React, { useState } from "react";
import { createMenuItem } from "./api.js";
import { MENU_TAGS, MAX_NAME_LENGTH, MAX_DESCRIPTION_LENGTH } from "./dietaryRestrictions.js";
import "./MenuItemForm.css";

function MenuItemForm({ restaurantId, onItemAdded }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [restrictions, setRestrictions] = useState([]);

  const handleRestrictionChange = (e) => {
    const value = e.target.value;
    setRestrictions((prev) =>
      prev.includes(value) ? prev.filter((r) => r !== value) : [...prev, value]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !price) {
      setError("Name and price are required.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const newItem = await createMenuItem(restaurantId, {
        name,
        description,
        price: Number(price),
        restrictions,
      });
      
      
      setName("");
      setDescription("");
      setPrice("");
      setRestrictions([]);
      
      if (onItemAdded) {
        onItemAdded(newItem);
      }
    } catch (err) {
      setError(err.message || "Failed to create menu item.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="menu-item-form" onSubmit={handleSubmit}>
      <h3>Add New Menu Item</h3>
      {error && <p className="form-error" role="alert">{error}</p>}
      
      <div className="form-group">
        <label htmlFor="itemName">Item Name *</label>
        <input
          id="itemName"
          type="text"
          maxLength={100}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Cheeseburger"
          maxLength={MAX_NAME_LENGTH}
          required
        />
        <span className="char-count">
          {name.length}/{MAX_NAME_LENGTH}
        </span>
      </div>

      <div className="form-group">
        <label htmlFor="itemDescription">Description</label>
        <textarea
          id="itemDescription"
          maxLength={500}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="e.g., Juicy beef patty with cheddar cheese"
          maxLength={MAX_DESCRIPTION_LENGTH}
        />
        <span className="char-count">
          {description.length}/{MAX_DESCRIPTION_LENGTH}
        </span>
      </div>

      <div className="form-group">
        <label htmlFor="itemPrice">Price ($) *</label>
        <input
          id="itemPrice"
          type="number"
          step="0.01"
          min="0"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="9.99"
          required
        />
      </div>
      <div className="form-group">
        <label>Dietary tags</label>
        <div className="restrictions-checkbox-group">
          {MENU_TAGS.map((tag) => (
            <label key={tag}>
              <input
                type="checkbox"
                value={tag}
                checked={restrictions.includes(tag)}
                onChange={handleRestrictionChange}
              />
              {tag}
            </label>
          ))}
        </div>
      </div>
        
      <button type="submit" disabled={submitting} className="submit-btn">
        {submitting ? "Adding..." : "Add Menu Item"}
      </button>
    </form>
  );
}

export default MenuItemForm;