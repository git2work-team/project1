import React, { useEffect, useRef, useState } from "react";
import "./RestaurantCard.css";
import OpenNowBadge from "./OpenNowBadge";
import { API_URL } from "./config.js";

function Stars(props) {
  return (
    <span>
      {[1, 2, 3, 4, 5].map((idx) => {
        let starFill = props.rating - (idx - 1);

        if (starFill < 0) {
          starFill = 0;
        }

        if (starFill > 1) {
          starFill = 1;
        }

        const starFillPercentage = starFill * 100;

        return (
          <span
            key={idx}
            style={{
              display: "inline-block",
              fontSize: props.size || "16px",
              backgroundImage: `linear-gradient(to right, orange ${starFillPercentage}%, lightgray ${starFillPercentage}%)`,
              backgroundClip: "text",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              color: "transparent",
            }}
          >
            ★
          </span>
        );
      })}
    </span>
  );
}

function RestaurantCard({ restaurant, onClick }) {
  const [googlePhoto, setGooglePhoto] = useState(null);
  const photoContainerRef = useRef(null);

  useEffect(() => {
    const container = photoContainerRef.current;

    if (!container || !restaurant.googlePlaceId) {
      return;
    }

    let active = true;

    // Load the photo when the card gets close to the screen.
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) {
          return;
        }

        observer.disconnect();

        fetch(`${API_URL}/restaurants/${restaurant._id}/google-photo`)
          .then((response) => {
            if (!response.ok) {
              throw new Error("Could not load photo");
            }

            return response.json();
          })
          .then((data) => {
            if (active) {
              setGooglePhoto(data);
            }
          })
          .catch((error) => console.error(error));
      },
      { rootMargin: "200px" }
    );

    observer.observe(container);

    return () => {
      active = false;
      observer.disconnect();
    };
  }, [restaurant._id, restaurant.googlePlaceId]);

  const {
    name,
    description,
    address,
    rating = 4.5,
    cuisine,
    cuisineLabel,
    openingHours,
  } = restaurant;

  return (
    <div
      className="restaurant-card"
      onClick={() => onClick(googlePhoto)}
      style={{ cursor: "pointer" }}
    >
      <div className="card-photo-container" ref={photoContainerRef}>
        {(googlePhoto?.imageUrl || restaurant.reviewPhotoUrl) && (
          <img
            src={googlePhoto?.imageUrl || restaurant.reviewPhotoUrl}
            alt={`Photo of ${name}`}
            className="card-photo"
          />
        )}
      </div>

      <div className="card-info">
        <div className="card-header">
          <h3 className="restaurant-name">{name}</h3>

          {(cuisineLabel || cuisine) && (
            <span className="cuisine-badge">{cuisineLabel || cuisine}</span>
          )}
        </div>

        <div className="restaurant-rating">
          <Stars rating={rating} size="18px" />

          <span className="rating-score" style={{ marginLeft: "6px" }}>
            {rating.toFixed(1)}
          </span>

          <OpenNowBadge openingHours={openingHours} />
        </div>

        <p className="restaurant-description">
          {description || "No description available for this restaurant."}
        </p>

        <div className="restaurant-location">
          <span className="location-icon">📍</span>
          <span className="location-text">{address}</span>
        </div>
      </div>
    </div>
  );
}

export default RestaurantCard;