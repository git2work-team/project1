import React, { useEffect, useState } from "react";
import { getMenuItems } from "./api.js";

// Prices are saved as numbers (like 4.5), so show them as "$4.50"
function formatPrice(price) {
  return `$${Number(price).toFixed(2)}`;
}

// The Menu section on the restaurant page. Loads the menu items for this restaurant from the backend.
// The styles (rx-menu-row) are in RestaurantExtras.css.
function RestaurantMenu(props) {
  // forId says which restaurant this answer belongs to. React's lint rules do not allow
  // setState right at the start of an effect, so "loading" is worked out from forId instead.
  const [result, setResult] = useState({ forId: null, items: [], error: "" });

  useEffect(() => {
    if (!props.restaurantId) {
      return;
    }
    // ignore an old answer if the user already opened another restaurant
    let ignore = false;
    getMenuItems(props.restaurantId)
      .then((menuItems) => {
        if (!ignore) {
          setResult({ forId: props.restaurantId, items: menuItems, error: "" });
        }
      })
      .catch(() => {
        if (!ignore) {
          setResult({ forId: props.restaurantId, items: [], error: "Could not load the menu." });
        }
      });
    return () => {
      ignore = true;
    };
  }, [props.restaurantId]);

  // still loading until the answer for this restaurant comes back
  const loading = result.forId !== props.restaurantId;
  const { items, error } = result;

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
