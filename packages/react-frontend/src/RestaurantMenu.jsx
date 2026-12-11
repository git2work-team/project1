import React, { useEffect, useState } from "react";
import { getMenuItems, getUserById } from "./api.js";
import MenuItemForm from "./MenuItemForm";
import { getCurrentUser } from "./auth.js";
import { itemMatchesUser, sortTags } from "./dietaryRestrictions.js";

// Prices are saved as numbers (like 4.5), so show them as "$4.50"
function formatPrice(price) {
  return `$${Number(price).toFixed(2)}`;
}

// The Menu section on the restaurant page. Loads the menu items for this restaurant from the backend.
// The styles (rx-menu-row) are in RestaurantExtras.css.
function RestaurantMenu(props) {
  const [result, setResult] = useState({ forId: null, items: [], error: "" });
  const [showForm, setShowForm] = useState(false);
  const [restrictions, setRestrictions] = useState(null);
  const [restrictionsFailed, setRestrictionsFailed] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const user = getCurrentUser();
  const userId = user ? user._id : null;

  useEffect(() => {
    if (!userId) {
      return;
    }
    let ignore = false;
    getUserById(userId)
      .then((saved) => {
        if (!ignore) {
          setRestrictions(saved.dietaryRestrictions || []);
        }
      })
      .catch(() => {
        if (!ignore) {
          // better to show the whole menu than none of it
          setRestrictions([]);
          setRestrictionsFailed(true);
        }
      });
    return () => {
      ignore = true;
    };
  }, [userId]);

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

  // still loading until the answer for this restaurant (and the person's restrictions) comes back
  const loading = result.forId !== props.restaurantId || (userId !== null && restrictions === null);
  const { items, error } = result;

  const handleItemAdded = (newItem) => {
    setResult((prev) => ({
      ...prev,
      items: [...prev.items, newItem].sort((a, b) => a.name.localeCompare(b.name)),
    }));
    setShowForm(false); //close the form once they add it
  };

  // Logged out people, and people with no restrictions, see every item and no button
  const userRestrictions = restrictions || [];
  const canFilter = userRestrictions.length > 0;
  const hiddenCount = canFilter
    ? items.filter((item) => !itemMatchesUser(item, userRestrictions)).length
    : 0;
  const visibleItems =
    canFilter && !showAll ? items.filter((item) => itemMatchesUser(item, userRestrictions)) : items;

  let content;
  if (loading) {
    content = <p>Loading menu...</p>;
  } else if (error) {
    content = <p>{error}</p>;
  } else if (items.length === 0) {
    content = (
      <div className="empty-menu-state">
        <p>No menu items yet.</p>
        {user && (
          <button
            type="button"
            className="add-item-toggle-btn"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? "Cancel" : "Add Menu Item"}
          </button>
        )}
      </div>
    );
  } else {
    content = (
      <>
        {canFilter && (
          <div className="rx-diet-bar">
            <button
              type="button"
              className={showAll ? "rx-pill" : "rx-pill rx-pill-active"}
              aria-pressed={!showAll}
              onClick={() => setShowAll(!showAll)}
            >
              {showAll ? "Showing all items" : "Matching my diet ✓"}
            </button>
            {!showAll && hiddenCount > 0 && (
              <span className="rx-diet-hidden">
                {hiddenCount} {hiddenCount === 1 ? "item" : "items"} hidden
              </span>
            )}
          </div>
        )}
        {restrictionsFailed && (
          <p role="status">Could not load your dietary restrictions, so every item is shown.</p>
        )}
        {visibleItems.length === 0 && (
          <p role="status">No items match your dietary restrictions. Switch to show all items.</p>
        )}
        {visibleItems.map((item) => {
          const dimmed = canFilter && !itemMatchesUser(item, userRestrictions);
          return (
            <div key={item._id} className={dimmed ? "rx-menu-row rx-menu-row-dim" : "rx-menu-row"}>
              <div className="rx-menu-main">
                <span className="rx-menu-name">{item.name}</span>
                <span className="rx-menu-description">{item.description}</span>
                <span className="rx-menu-tags">{sortTags(item.restrictions).join(", ")}</span>
              </div>
              <span className="rx-menu-price">{formatPrice(item.price)}</span>
            </div>
          );
        })}
        {user && (
          <button
            type="button"
            className="add-item-toggle-btn"
            onClick={() => setShowForm(!showForm)}
            style={{ marginTop: "12px" }}
          >
            {showForm ? "Cancel" : "+ Add Another Item"}
          </button>
        )}
      </>
    );
  }

  return (
    <section id="menu" className="rx-menu">
      <h2>Menu</h2>
      {content}
      {showForm && <MenuItemForm restaurantId={props.restaurantId} onItemAdded={handleItemAdded} />}
    </section>
  );
}

export default RestaurantMenu;
