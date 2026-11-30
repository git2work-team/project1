import React, { useState, useEffect } from "react";
import { getCurrentUser } from "./auth.js";
import { getSavedRestaurants, unsaveRestaurant } from "./api.js";
import "./WantToTry.css";
import { updateSavedRestaurantTried } from "./api.js";

const deals = [
  "Woodstock's Pizza - deal of the week",
  "Taqueria Santa Cruz - deal of the week",
  "Scout Coffee - student discount",
];

const filters = ["All", "Deals", "Short wait", "Tried"];

function SpotCard(props) {
  const spot = props.spot;
  let tagClass = "wtt-tag";
  if (spot.tag === "Deal") {
    tagClass += " wtt-tag-deal";
  } else if (spot.tag === "Short wait") {
    tagClass += " wtt-tag-short";
  } else {
    tagClass += " wtt-tag-wait";
  }

  return (
    <div className={spot.tried ? "wtt-card wtt-card-tried" : "wtt-card"}>
      <div className="wtt-image">IMAGE</div>
      <div className="wtt-info">
        <h3>
          <button onClick={() => props.openRestaurant(spot)}>{spot.name}</button>
        </h3>
        <span className={tagClass}>{spot.tag}</span>
      </div>
      <div className="wtt-actions">
        <button className="wtt-btn wtt-btn-orange" onClick={() => props.toggleTried(spot._id)}>
          {spot.tried ? "Tried ✓" : "Mark as tried"}
        </button>
        <button className="wtt-btn wtt-btn-outline" onClick={() => props.removeSpot(spot._id)}>
          Remove
        </button>
      </div>
    </div>
  );
}

function WantToTry(props) {
  const [spots, setSpots] = useState([]);
  const [filter, setFilter] = useState("All");
  const [, setError] = useState("");
  const user = getCurrentUser();
  useEffect(() => {
    if (!user) {
      window.location.href = "/Login";
      return;
    }
    getSavedRestaurants(user._id)
      .then((data) => {
        const restaurants = data
          .filter((saved) => saved.restaurantId)
          .map((saved) => ({ ...saved.restaurantId, tried: saved.tried ?? false }));
        setSpots(restaurants);
      })
      .catch((error) => {
        setError(error.message);
      });
  }, []);
  async function toggleTried(id) {
    const spot = spots.find((i) => i._id === id);
    if (!spot) return;
    try {
      const { tried } = await updateSavedRestaurantTried(user._id, id, !spot.tried);
      setSpots((curr) =>
        curr.map((i) => {
          if (i._id === id) return { ...i, tried };
          else {
            return i;
          }
        })
      );
    } catch (error) {
      setError(error.message);
    }
  }

  async function removeSpot(id) {
    try {
      //Remove saved restaurant from MongoDB
      await unsaveRestaurant(user._id, id);
      //Remove restaurant from the "saved" screen
      setSpots((currentSpots) => {
        return currentSpots.filter((spot) => spot._id !== id);
      });
    } catch (error) {
      setError(error.message);
    }
  }

  if (!user) {
    return null;
  }

  const shown = spots.filter((spot) => {
    if (filter === "Deals") return spot.tag === "Deal";
    if (filter === "Short wait") return spot.tag === "Short wait";
    if (filter === "Tried") return spot.tried;
    return true;
  });

  return (
    <div className="wtt-page">
      <h1>My Want-to-Try List</h1>

      <div className="wtt-filters">
        {filters.map((name) => (
          <button
            key={name}
            className={filter === name ? "wtt-pill wtt-pill-active" : "wtt-pill"}
            onClick={() => setFilter(name)}
          >
            {name}
          </button>
        ))}
      </div>

      <div className="wtt-body">
        <div className="wtt-list">
          {shown.length === 0 && <p className="wtt-empty">No places here yet.</p>}
          {shown.map((spot) => (
            <SpotCard
              key={spot._id}
              spot={spot}
              toggleTried={toggleTried}
              removeSpot={removeSpot}
              openRestaurant={props.openRestaurant}
            />
          ))}
        </div>

        <div className="wtt-deals">
          <h3>Deals this week</h3>
          {deals.map((deal) => (
            <div key={deal} className="wtt-deal-row">
              {deal}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default WantToTry;
