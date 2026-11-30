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
import { getCurrentUser } from "./auth.js";

function MyApp() {
  const [currentUrl, setCurrentUrl] = useState(() => new URL(window.location.href));

  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  // Set while the user is writing a review; shows the Review page for that restaurant
  const [reviewingRestaurant, setReviewingRestaurant] = useState(null);

  useEffect(() => {
    function handlePopState() {
      setCurrentUrl(new URL(window.location.href));
      setSelectedRestaurant(null);
      setReviewingRestaurant(null);
    }

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  function openRestaurant(restaurant) {
    setSelectedRestaurant(restaurant);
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

  const restaurantPage = selectedRestaurant && (
    <RestaurantPage selectedRestaurant={selectedRestaurant} onReview={startReview} />
  );

  let content;
  switch (currentUrl.pathname) {
    case "/Browse":
      content = restaurantPage || (
        <Browse
          openRestaurant={openRestaurant}
          initialSearch={currentUrl.searchParams.get("search")}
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
    default:
      content = restaurantPage || (
        <Homepage openRestaurant={openRestaurant} onSearch={handleHomepageSearch} />
      );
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
