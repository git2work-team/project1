import React, { useEffect, useState } from "react";
import { getMenuItems } from "./api.js";

// Prices are saved as numbers (like 4.5), so show them as "$4.50"
function formatPrice(price) {
  return `$${Number(price).toFixed(2)}`;
}

// The Menu section on the restaurant page. Loads the menu items for this restaurant from the backend.
// The styles (rx-menu-row) are in RestaurantExtras.css.
function RestaurantMenu(props) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!props.restaurantId) {
      return;
    }
    // ignore an old answer if the user already opened another restaurant
    let ignore = false;
    setLoading(true);
    setError("");
    getMenuItems(props.restaurantId)
      .then((menuItems) => {
        if (!ignore) {
          setItems(menuItems);
        }
      })
      .catch(() => {
        if (!ignore) {
          setItems([]);
          setError("Could not load the menu.");
        }
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false);
        }
      });
    return () => {
      ignore = true;
    };
  }, [props.restaurantId]);

  let content;
  if (loading) {
    content = <p>Loading menu...</p>;
  } else if (error) {
    content = <p>{error}</p>;
  } else if (items.length === 0) {
    content = <p>No menu items yet.</p>;
  } else {
    content = items.map((item) => (
      <div key={item._id} className="rx-menu-row">
        <span>
          {item.name}
          {item.description && <span className="rx-menu-description">{item.description}</span>}
        </span>
        <span>{formatPrice(item.price)}</span>
      </div>
    ));
  }

  return (
    <section id="menu" className="rx-menu">
      <h2>Menu</h2>
      {content}
    </section>
  );
}

export default RestaurantMenu;
