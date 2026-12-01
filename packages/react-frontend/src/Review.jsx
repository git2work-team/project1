import React, { useState } from "react";
import "./Review.css";
import Form from "./Form";
import { getCurrentUser } from "./auth";
import { createReview, uploadReviewPhoto } from "./api";

function Review(props) {
  const restaurant = props.restaurant;
  const [error, setError] = useState("");
  const [photoWarning, setPhotoWarning] = useState("");

  if (!restaurant) {
    return (
      <div className="container reviewPage">
        <p>Pick a restaurant from Browse and press its review card to write a review.</p>
      </div>
    );
  }

  //Add a review, upload photos (belongs to the test user), then go back to the restaurant page
  async function addReview(review, photos) {
    const user = getCurrentUser();
    if (!user) {
      return;
    }
    setError("");
    try {
      const createdReview = await createReview({
        ...review,
        restaurantId: restaurant._id,
      });
      let failedPhotos = 0;
      for (const photo of photos) {
        try {
          await uploadReviewPhoto(createdReview._id, photo);
        } catch {
          failedPhotos += 1;
        }
      }
      if (failedPhotos > 0) {
        setPhotoWarning(
          `Your review was posted. ${failedPhotos} of ${photos.length} photos could not be added.}`
        );
        return;
      }
      props.onDone();
    } catch (err) {
      // e.g. "You already reviewed this restaurant" from the backend
      setError(err.message);
    }
  }

  return (
    <div className="container reviewPage">
      <h1 className="reviewRestaurantName">{restaurant.name}</h1>
      <p className="reviewRestaurantAddress">{restaurant.address}</p>
      {error && <p className="reviewError">{error}</p>}
      {photoWarning ? (
        <>
          <p role="status">{photoWarning}</p>
          <button type="button" onClick={props.onDone}>
            Back to restaurant
          </button>
        </>
      ) : (
        <Form handleSubmit={addReview} />
      )}
    </div>
  );
}

export default Review;
