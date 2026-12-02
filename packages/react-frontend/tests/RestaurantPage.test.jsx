import React from "react";
import { jest, test, expect } from "@jest/globals";import { fireEvent, render, screen } from "@testing-library/react";
jest.unstable_mockModule("../src/RestaurantExtras.css", () => ({}));

const { RestaurantPhotos } = await import("../src/RestaurantExtras.jsx");
test("shows Google and review photos together in the gallery", () => {
    
  const reviewPhotos = [
    {
      _id: "review-photo-1",
      imageUrl: "https://example.com/review-photo.jpg",
    },
  ];

  const googlePhoto = {
    imageUrl: "https://example.com/google-photo.jpg",
    authorAttributions: [
      {
        displayName: "Photo Author",
        uri: "https://example.com/author",
      },
    ],
    googleMapsUri: "https://example.com/google-maps-photo",
  };

  render(
    <RestaurantPhotos
      photos={reviewPhotos}
      googlePhoto={googlePhoto}
    />
  );

  // Open the full gallery.
  fireEvent.click(screen.getByText("See all photos (2)"));

  const googleImage = screen.getByAltText("Google restaurant photo");
  const reviewImage = screen.getByAltText("Restaurant review photo");

  expect(googleImage.getAttribute("src")).toBe(googlePhoto.imageUrl);
  expect(reviewImage.getAttribute("src")).toBe(reviewPhotos[0].imageUrl);
  expect(screen.getByText("Photo Author")).toBeTruthy();
  expect(screen.getByText("View the original photo on Google Maps")).toBeTruthy();
});