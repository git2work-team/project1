import React, { useEffect, useState } from "react";
import WantToTry from "./WantToTry";
import Review from "./Review";
import Navbar from "./Navbar";
import Homepage from "./Homepage";
import RestaurantPage from "./RestaurantPage.jsx";
import Browse from "./Browse";
import Login from "./Login";
import Signup from "./Signup";
import Settings from "./Settings";
import NotFound from "./NotFound";
import { getCurrentUser } from "./auth.js";
import { getRestaurantById } from "./api.js";

function MyApp() {
  const [currentUrl, setCurrentUrl] = useState(() => new URL(window.location.href));

  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  // Set while the user is writing a review; shows the Review page for that restaurant
  const [reviewingRestaurant, setReviewingRestaurant] = useState(null);

  const restaurantId = currentUrl.searchParams.get("restaurant");

  const [restaurantError, setRestaurantError] = useState("");

  let activeRestaurant = null;

  if (selectedRestaurant && selectedRestaurant._id === restaurantId) {
    activeRestaurant = selectedRestaurant;
  }

  useEffect(() => {
    // Back/forward changes the URL. The tab links (#menu, #hours...) also fire popstate,
    // so do not clear selectedRestaurant here. activeRestaurant already checks that it
    // matches the restaurant id in the URL, so a real page change still loads the right one.
    function handlePopState() {
      setCurrentUrl(new URL(window.location.href));
      setReviewingRestaurant(null);
      setRestaurantError("");
    }

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    //checks if we need to fetch anything
    if (!restaurantId || activeRestaurant) return;
    //cancels HTTP request
    const controller = new AbortController();
    //fetch the restaurant from backend
    getRestaurantById(restaurantId, controller.signal)
      .then((restaurant) => {
        if (!controller.signal.aborted) setSelectedRestaurant(restaurant);
      })
      .catch((error) => {
        if (!controller.signal.aborted) setRestaurantError(error.message);
      });
    //cancel the old request
    return () => controller.abort();
  }, [restaurantId, activeRestaurant]);

  function updateBrowseFilters({searchTerm, selectedCuisines, sortBy}) {
    const url = new URL(window.location.href);
    url.searchParams.delete("search");
    url.searchParams.delete("cuisine");
    url.searchParams.delete("sort");

    if(searchTerm) url.searchParams.set("search", searchTerm);
    for (const cuisine of selectedCuisines) {
      url.searchParams.append("cuisine", cuisine)
    }
    if (sortBy) url.searchParams.set("sort", sortBy);
    window.history.replaceState(window.history.state, "", url);
    setCurrentUrl(url);
  }

  function openRestaurant(restaurant) {
    const params = new URLSearchParams({ restaurant: restaurant._id });
    window.history.pushState({}, "", `/Browse?${params}`);
    setCurrentUrl(new URL(window.location.href));
    setSelectedRestaurant(restaurant);
    setRestaurantError("");
  }

  function handleHomepageSearch(query) {
    const params = new URLSearchParams({ search: query.trim() });
    window.history.pushState({}, "", `/Browse?${params}`);
    setCurrentUrl(new URL(window.location.href));
  }

  function startReview(restaurant) {
    if (!getCurrentUser()) {
      window.location.href = "/Login";
      return;
    }
    setReviewingRestaurant(restaurant);
  }

  let restaurantPage = null;
  if (activeRestaurant) {
    restaurantPage = (
      <RestaurantPage selectedRestaurant={activeRestaurant} onReview={startReview} />
    );
  } else if (restaurantId) {
    restaurantPage = <p>{restaurantError || "Loading restaurant..."}</p>;
  }

  let content;
  switch (currentUrl.pathname) {
    case "/Browse":
      content = restaurantPage || (
        <Browse
          openRestaurant={openRestaurant}
          searchTerm={currentUrl.searchParams.get("search") ?? ""}
          selectedCuisines={currentUrl.searchParams.getAll("cuisine")}
          sortBy={currentUrl.searchParams.get("sort") ?? ""}
          onFiltersChange={updateBrowseFilters}
        />
      );
      break;
    case "/Review":
      content = restaurantPage || <Review restaurant={null} />;
      break;
    case "/WantToTry":
      content = restaurantPage || <WantToTry openRestaurant={openRestaurant} />;
      break;
    case "/Login":
      content = <Login />;
      break;
    case "/Signup":
      content = <Signup />;
      break;
    case "/Settings":
      content = <Settings />;
      break;
    case "/":
      content = restaurantPage || (
        <Homepage openRestaurant={openRestaurant} onSearch={handleHomepageSearch} />
      );
      break;
    default:
      content = <NotFound />;
      break;
  }

  if (reviewingRestaurant) {
    content = (
      <Review restaurant={reviewingRestaurant} onDone={() => setReviewingRestaurant(null)} />
    );
  }

  return (
    <div className="full-container">
      <Navbar />
      {content}
    </div>
  );
}

export default MyApp;
