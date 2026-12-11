import React, { useState, useEffect } from "react";
import { getCurrentUser } from "./auth.js";
import { getSavedRestaurants, unsaveRestaurant } from "./api.js";
import OpenNowBadge from "./OpenNowBadge";
import "./WantToTry.css";
import { updateSavedRestaurantTried } from "./api.js";

const filters = ["All", "Not tried", "Tried"];

function SpotCard(props) {
  const spot = props.spot;

  return (
    <article className={spot.tried ? "wtt-card wtt-card-tried" : "wtt-card"}>
      {/* the photo opens the restaurant page, like the name does */}
      <button
        type="button"
        className="wtt-photo"
        onClick={() => props.openRestaurant(spot)}
        aria-label={`Open ${spot.name}`}
      >
        {spot.reviewPhotoUrl ? (
          <img src={spot.reviewPhotoUrl} alt={`Photo of ${spot.name}`} />
        ) : (
          <span>No photos yet</span>
        )}
      </button>

      <div className="wtt-info">
        <h3>
          <button type="button" onClick={() => props.openRestaurant(spot)}>
            {spot.name}
          </button>
        </h3>

        <div className="wtt-badges">
          {(spot.cuisineLabel || spot.cuisine) && (
            <span className="wtt-cuisine">{spot.cuisineLabel || spot.cuisine}</span>
          )}
          <OpenNowBadge openingHours={spot.openingHours} />
        </div>

        {spot.description && <p className="wtt-description">{spot.description}</p>}

        <div className="wtt-location">
          <span aria-hidden="true">📍</span>
          <span className="wtt-location-text">{spot.address}</span>
        </div>
      </div>

      <div className="wtt-actions">
        <button
          type="button"
          className={spot.tried ? "wtt-btn wtt-btn-tried" : "wtt-btn"}
          onClick={() => props.toggleTried(spot._id)}
        >
          {spot.tried ? "Tried ✓" : "Mark as tried"}
        </button>
        <button type="button" className="wtt-btn" onClick={() => props.removeSpot(spot._id)}>
          Remove
        </button>
      </div>
    </article>
  );
}

function WantToTry(props) {
  const [spots, setSpots] = useState([]);
  const [filter, setFilter] = useState("All");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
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
      })
      .finally(() => setIsLoading(false));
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

  const shown = spots 
  .filter((spot) => {
    if (filter === "Not tried") return !spot.tried;
    if(filter === "Tried") return spot.tried;
    return true;
  })
  .sort ((first, second) => Number(first.tried) - Number(second.tried));
  let emptyText = "";
  if (!isLoading && shown.length === 0) {
    emptyText =
      spots.length === 0
        ? "You haven't saved any restaurants yet. Press Save on a restaurant page to add it here."
        : "No restaurants match this filter.";
  }

  return (
    <div className="wtt-page">
      <h1>Saved</h1>

      <div className="wtt-filters">
        {filters.map((name) => (
          <button
            key={name}
            type="button"
            className={filter === name ? "wtt-pill wtt-pill-active" : "wtt-pill"}
            onClick={() => setFilter(name)}
          >
            {name}
          </button>
        ))}
      </div>

      {error && (
        <p className="wtt-message wtt-message-error" role="alert">
          {error}
        </p>
      )}
      {isLoading && (
        <p className="wtt-message" role="status">
          Loading your saved restaurants...
        </p>
      )}
      {emptyText && (
        <p className="wtt-message" role="status">
          {emptyText}
        </p>
      )}

      <div className="wtt-list">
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
    </div>
  );
}

export default WantToTry;
