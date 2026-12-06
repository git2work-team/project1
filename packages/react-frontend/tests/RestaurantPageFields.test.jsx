import React from "react";
import { jest, test, expect, afterEach } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import RestaurantPage from "../src/RestaurantPage.jsx";

const originalFetch = globalThis.fetch;

// Reviews come back for /reviews?..., everything else (menu, saved) gets []
function mockReviews(reviews) {
  globalThis.fetch = jest.fn(async (url) => ({
    ok: true,
    status: 200,
    json: async () => (url.includes("/reviews?") ? reviews : []),
  }));
}

function makeReview(id, rating) {
  return { _id: id, rating, description: "Good", createdAt: "2026-10-01", votes: [] };
}

afterEach(() => {
  globalThis.fetch = originalFetch;
});

// Like most restaurants in our database: no phone, email, website, price or dietary tags
const plainRestaurant = { _id: "r1", name: "Scout Coffee", address: "1130 Garden Street" };

test("shows No reviews yet instead of a 0.0 rating", async () => {
  mockReviews([]);
  render(<RestaurantPage selectedRestaurant={plainRestaurant} />);
  await screen.findByText("No menu items yet.");

  expect(screen.getByText("No reviews yet")).toBeInTheDocument();
  expect(screen.queryByText("0.0")).not.toBeInTheDocument();
  expect(screen.queryByText(/0 reviews/)).not.toBeInTheDocument();
});

test("says 1 review for one review", async () => {
  mockReviews([makeReview("a", 4)]);
  render(<RestaurantPage selectedRestaurant={plainRestaurant} />);

  expect(await screen.findByText("(1 review)")).toBeInTheDocument();
});

test("says 2 reviews for two reviews", async () => {
  mockReviews([makeReview("a", 4), makeReview("b", 5)]);
  render(<RestaurantPage selectedRestaurant={plainRestaurant} />);

  expect(await screen.findByText("(2 reviews)")).toBeInTheDocument();
});
