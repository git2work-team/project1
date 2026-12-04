import React from "react";
import { jest, test, expect } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react";

jest.unstable_mockModule("../src/RestaurantExtras.css", () => ({}));

const { RestaurantPhotos } = await import("../src/RestaurantExtras.jsx");

test("shows review photos together in the gallery", () => {
  const reviewPhotos = [
    {
      _id: "photo-1",
      imageUrl: "https://example.com/pancakes.jpg",
    },
    {
      _id: "photo-2",
      imageUrl: "https://example.com/waffles.jpg",
    },
  ];

  render(<RestaurantPhotos photos={reviewPhotos} />);

  fireEvent.click(screen.getByText("See all photos (2)"));

  const galleryPhotos = screen.getAllByAltText("Restaurant review photo");

  expect(galleryPhotos).toHaveLength(2);
  expect(galleryPhotos[0].getAttribute("src")).toBe(reviewPhotos[0].imageUrl);
  expect(galleryPhotos[1].getAttribute("src")).toBe(reviewPhotos[1].imageUrl);
});

test("shows a message when there are no review photos", () => {
  render(<RestaurantPhotos photos={[]} />);

  expect(screen.getByText("No photos yet")).toBeTruthy();
});