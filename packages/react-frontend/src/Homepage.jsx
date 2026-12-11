import React, { useState, useEffect } from "react";
import "./Homepage.css";
import RestaurantCard from "./RestaurantCard";
import { getRestaurants } from "./api.js";

const SLIDES_TEXT = [
  "Find out what you like",
  "Discover top rated spots in SLO",
  "Save your favorite restaurants",
  "Share your dining reviews",
];

function Homepage(props) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [restaurants, setRestaurants] = useState([]);
  const [loadStatus, setLoadStatus] = useState("loading");
  const [searchQuery, setSearchQuery] = useState("");

  //fetch restaurants from the backend
  useEffect(() => {
    getRestaurants()
      .then((data) => {
        // get the top four
        const sortedTopFour = data.sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, 4);

        setRestaurants(sortedTopFour);
        setLoadStatus("loaded");
      })
      .catch(() => setLoadStatus("error"));
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    if (props.onSearch) {
      props.onSearch(searchQuery);
    }
  };

  const handleNextSlide = () => {
    if (restaurants.length === 0) return;
    setCurrentSlide((prevSlide) => (prevSlide + 1) % restaurants.length);
  };

  const restaurantCount = restaurants.length;

  // auto-rotate slides
  useEffect(() => {
    if (restaurantCount === 0) return;

    const timer = setInterval(() => {
      setCurrentSlide((prevSlide) => (prevSlide + 1) % restaurantCount);
    }, 6000);

    return () => clearInterval(timer);
  }, [currentSlide, restaurantCount]);

  const handlePrevSlide = () => {
    if (restaurants.length === 0) return;
    setCurrentSlide((prevSlide) => (prevSlide === 0 ? restaurants.length - 1 : prevSlide - 1));
  };

  const currentRestaurant = restaurants[currentSlide % restaurants.length];
  const currentText = SLIDES_TEXT[currentSlide % SLIDES_TEXT.length];

  return (
    <div className="homepage-container">
      <div className="search-section">
        <form onSubmit={handleSearchSubmit} className="search-input-wrapper">
          <span className="search-icon"></span>
          <input
            type="text"
            className="search-input"
            placeholder="🔎 Search restaurants, cuisines..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </form>
      </div>

      {restaurants.length === 0 ? (
        <p role={loadStatus === "error" ? "alert" : "status"}>
          {
            {
              loading: "Loading top-rated spots...",
              loaded: "No restaurants available yet.",
              error: "Could not load top-rated restaurants. Try refreshing the page.",
            }[loadStatus]
          }
        </p>
      ) : (
        <div className="main-banner">
          <div className="banner-left-box">
            <div className="slide-content">
              <h2>{currentText}</h2>
            </div>

            <div className="carousel-controls">
              <div className="dots">
                {restaurants.map((_, index) => (
                  <span
                    key={index}
                    className={`dot ${index === currentSlide ? "active" : ""}`}
                    onClick={() => setCurrentSlide(index)}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="banner-right-box">
            <div className="card-display-area">
              <RestaurantCard
                restaurant={currentRestaurant}
                onClick={() => props.openRestaurant(currentRestaurant)}
              />
            </div>

            <div className="bottom-controls-bar">
              <button
                onClick={handlePrevSlide}
                className="arrow-btn-small"
                aria-label="Previous spot"
              >
                ‹
              </button>

              <div className="dots-bottom">
                {restaurants.map((_, index) => (
                  <span
                    key={index}
                    className={`mini-dot ${index === currentSlide ? "active" : ""}`}
                    onClick={() => setCurrentSlide(index)}
                  />
                ))}
              </div>

              <button onClick={handleNextSlide} className="arrow-btn-small" aria-label="Next spot">
                ›
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Homepage;
