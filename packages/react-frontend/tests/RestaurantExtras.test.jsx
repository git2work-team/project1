import React from "react";
import { jest, test, expect, beforeEach } from "@jest/globals";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";

const getSavedRestaurants = jest.fn();
const saveRestaurant = jest.fn();
const unsaveRestaurant = jest.fn();
const getCurrentUser = jest.fn();

jest.unstable_mockModule("../src/api.js", () => ({
  getSavedRestaurants,
  saveRestaurant,
  unsaveRestaurant,
}));

jest.unstable_mockModule("../src/auth.js", () => ({
  getCurrentUser,
}));

const { RestaurantActions, RestaurantPhotos } = await import(
  "../src/RestaurantExtras.jsx"
);

beforeEach(() => {
  jest.clearAllMocks();
  getCurrentUser.mockReturnValue(null);
  getSavedRestaurants.mockResolvedValue([]);
  saveRestaurant.mockResolvedValue({});
  unsaveRestaurant.mockResolvedValue({});
});

test("renders Write a review, Add photos, and Save buttons and calls onReview", () => {
  const onReview = jest.fn();
  render(<RestaurantActions restaurantId="rest-1" onReview={onReview} />);

  fireEvent.click(screen.getByRole("button", { name: "Write a review" }));
  fireEvent.click(screen.getByRole("button", { name: "Add photos" }));

  expect(onReview).toHaveBeenCalledTimes(2);
  expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
});

test("loads saved status for logged-in user and toggles Save / Saved ✓", async () => {
  getCurrentUser.mockReturnValue({ _id: "user-1" });
  getSavedRestaurants.mockResolvedValueOnce([
    { restaurantId: { _id: "rest-1" } },
  ]);

  render(<RestaurantActions restaurantId="rest-1" onReview={() => {}} />);

  const saveBtn = await screen.findByRole("button", { name: "Saved ✓" });
  expect(saveBtn).toHaveClass("rx-btn-saved");

  fireEvent.click(saveBtn);
  await waitFor(() => {
    expect(unsaveRestaurant).toHaveBeenCalledWith("user-1", "rest-1");
  });
  expect(
    await screen.findByRole("button", { name: "Save" })
  ).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Save" }));
  await waitFor(() => {
    expect(saveRestaurant).toHaveBeenCalledWith("user-1", "rest-1");
  });
  expect(
    await screen.findByRole("button", { name: "Saved ✓" })
  ).toBeInTheDocument();
});

test("shows No photos yet when photos list is empty", () => {
  render(<RestaurantPhotos photos={[]} />);

  expect(screen.getByText("No photos yet")).toBeInTheDocument();
  expect(
    screen.queryByRole("button", { name: /See all photos/i })
  ).not.toBeInTheDocument();
});

