import React from "react";
import { jest, test, expect } from "@jest/globals";
import { render, screen } from "@testing-library/react";

jest.unstable_mockModule("../src/RestaurantCard.css", () => ({}));
jest.unstable_mockModule("../src/OpenNowBadge", () => ({
  default: () => null,
}));

const { default: RestaurantCard } = await import("../src/RestaurantCard.jsx");

test("shows a review photo when the restaurant has no Google photo", () => {
  const restaurant = {
    _id: "restaurant-1",
    name: "Brunch",
    address: "1 Grand Ave",
    rating: 5,
    reviewPhotoUrl: "https://example.com/pancakes.jpg",
  };

  render(<RestaurantCard restaurant={restaurant} onClick={() => {}} />);

  const photo = screen.getByAltText("Photo of Brunch");

  expect(photo.getAttribute("src")).toBe(restaurant.reviewPhotoUrl);
});