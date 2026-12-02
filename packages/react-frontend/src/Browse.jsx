import React, { useState, useEffect, useRef} from "react";
import { getRestaurants, getCuisines } from "./api.js";
import RestaurantCard from "./RestaurantCard";
import "./Browse.css";
function Browse(props) {
  const [searchTerm, setSearchTerm] = useState(props.initialSearch || "");
  const [selectedCuisines, setSelectedCuisines] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [loadStatus, setLoadStatus] = useState("loading");
  const [cuisinesFailed, setCuisinesFailed] = useState(false);
  const [sortBy, setSortBy] = useState("");
  const [cuisinesList, setCuisinesList] = useState([]);
  const [isCuisineOpen, setIsCuisineOpen] = useState(false);

  const dropdownRef = useRef(null);
  
  useEffect(() => {
    const handleClickOutside = (event) => {
      if(dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsCuisineOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);

  }, []);

  useEffect(() => {
    getCuisines()
      .then((data) => {
        if (Array.isArray(data)) {
          setCuisinesList(data);
        }
      })
      .catch(() => setCuisinesFailed(true));
  }, []);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      getRestaurants({ search: searchTerm, cuisine: selectedCuisines })
        .then((data) => {
          if (!active) return;
          setRestaurants(data);
          setLoadStatus("loaded");
        })
        .catch(() => {
          if (active) setLoadStatus("error");
        });
    }, 250);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [searchTerm, selectedCuisines]);


  const formatCuisineLabel = (str) => {
    if (!str) return "";
    return str
      .replace(/_/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  const handleCuisineToggle = (cuisine) => {
    setLoadStatus("loading");
    if (selectedCuisines.includes(cuisine)) {
      setSelectedCuisines(selectedCuisines.filter((c) => c !== cuisine));
    } else {
      setSelectedCuisines([...selectedCuisines, cuisine]);
    }
  };

  const handleClearFilters = () => {
    if (searchTerm || selectedCuisines.length) setLoadStatus("loading");
    setSearchTerm("");
    if (selectedCuisines.length) setSelectedCuisines([]);
    setSortBy("");
  };

  const sortedRestaurants = [...restaurants].sort((a, b) => {
    if (sortBy === "highestRated") {
      return (b.rating || 0) - (a.rating || 0);
    }
    if (sortBy === "mostReviewed") {
      return (b.reviewsNumber || 0) - (a.reviewsNumber || 0);
    }
    if (sortBy === "az") {
      return (a.name || "").localeCompare(b.name || "");
    }
    return 0;
  });

  return (
    <div className = "browse-container">
      <h1 className="browse-title">Browse Restaurants</h1>

      <div className="browse-controls-wrapper">
        <input
          type="text"
          placeholder="Search by name, address, description..."
          value={searchTerm}
          onChange={(e) => {
            setLoadStatus("loading");
            setSearchTerm(e.target.value);
          }}
          className="browse-search-input"
        />

        <div className="browse-filter-row">
          
          <div ref={dropdownRef} className="cuisine-dropdown-container">
            <button
              type="button"
              onClick={() => setIsCuisineOpen(!isCuisineOpen)}
              style={{
                width: "100%",
                padding: "10px 14px",
                borderRadius: "8px",
                border: "1px solid #ccc",
                background: "#fff",
                color: "#333",
                textAlign: "left",
                cursor: "pointer",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                fontSize: "14px",
                fontWeight: "normal",
              }}
            >
              <span>
                {selectedCuisines.length > 0
                  ? `Cuisines (${selectedCuisines.length})`
                  : "Cuisines"}
              </span>
              <span style={{ fontSize: "11px" }}>{isCuisineOpen ? "▲" : "▼"}</span>
            </button>

            {isCuisineOpen && (
              <div
                style={{
                  position: "absolute",
                  top: "calc(100% + 6px)",
                  left: 0,
                  width: "320px",
                  maxWidth: "90vw",
                  maxHeight: "260px",
                  overflowY: "auto",
                  background: "#fff",
                  border: "1px solid #ccc",
                  borderRadius: "8px",
                  padding: "12px",
                  zIndex: 100,
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "8px",
                }}
              >
                {cuisinesFailed && <span role="alert">Could not load cuisine filters.</span>}
                {Array.isArray(cuisinesList) &&
                  cuisinesList
                    .filter((cuisine) => typeof cuisine === "string" && cuisine.trim() !== "")
                    .map((cuisine) => {
                      const isSelected = selectedCuisines.includes(cuisine);
                      return (
                        <button
                          key={cuisine}
                          type="button"
                          onClick={() => handleCuisineToggle(cuisine)}
                          style={{
                            padding: "6px 12px",
                            borderRadius: "20px",
                            border: "1px solid #ccc",
                            background: isSelected ? "#287632" : "#f5f5f5",
                            color: isSelected ? "#fff" : "#333",
                            cursor: "pointer",
                            fontSize: "13px",
                            fontWeight: isSelected ? "600" : "400",
                          }}
                        >
                          {formatCuisineLabel(cuisine)} {isSelected && "✓"}
                        </button>
                      );
                    })}
              </div>
            )}
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="browse-sort-select"
          >
            <option value="">Sort By: Default</option>
            <option value="highestRated">Highest Rated ★</option>
            <option value="mostReviewed">Most Reviewed</option>
            <option value="az">Alphabetical (A-Z)</option>
          </select>

          <button
            type="button"
            onClick={handleClearFilters}
            className="clear-filters-btn"
          >
            <span className="btn-text">Clear Filters</span>
          </button>
        </div>
      </div>

      <div className="restaurants-grid">
        {loadStatus === "loading" && <p role="status">Loading restaurants...</p>}
        {loadStatus === "error" && (
          <p role="alert">Could not load restaurants. Try refreshing the page.</p>
        )}
        {loadStatus === "loaded" && sortedRestaurants.length === 0 && (
          <p role="status">No restaurants match your filters.</p>
        )}
        {loadStatus === "loaded" &&
          sortedRestaurants.map((restaurant) => (
            <RestaurantCard
              key={restaurant._id}
              restaurant={restaurant}
              onClick={(googlePhoto) =>
                props.openRestaurant({ ...restaurant, googlePhoto })
}
            />
          ))}
      </div>
    </div>
  );
}

export default Browse;
