import React from "react";
import { jest, test, expect, beforeEach } from "@jest/globals";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

const getSavedRestaurants = jest.fn();
const updateSavedRestaurantTried = jest.fn();
const unsaveRestaurant = jest.fn();

jest.unstable_mockModule("../src/auth.js", () => ({
  getCurrentUser: () => ({ _id: "user-1" }),
}));

jest.unstable_mockModule("../src/api.js", () => ({
  getSavedRestaurants,
  updateSavedRestaurantTried,
  unsaveRestaurant,
}));

jest.unstable_mockModule("../src/OpenNowBadge", () => ({
  default: () => null,
}));

jest.unstable_mockModule("../src/WantToTry.css", () => ({}));

const { default: WantToTry } = await import("../src/WantToTry.jsx");

beforeEach(() => {
  getSavedRestaurants.mockReset();
  updateSavedRestaurantTried.mockReset();
  unsaveRestaurant.mockReset();

  getSavedRestaurants.mockResolvedValue([
    {
      restaurantId: {
        _id: "restaurant-1",
        name: "Brunch",
        address: "1 Grand Ave",
        reviewPhotoUrl: "https://example.com/brunch.jpg",
      },
      tried: false,
    },
  ]);
});

test("shows a saved restaurant and lets the user mark it as tried", async () => {
  updateSavedRestaurantTried.mockResolvedValue({ tried: true });

  render(<WantToTry openRestaurant={jest.fn()} />);

  expect(await screen.findByText("Brunch")).toBeTruthy();

  const photo = screen.getByAltText("Photo of Brunch");
  expect(photo.getAttribute("src")).toBe("https://example.com/brunch.jpg");

  fireEvent.click(screen.getByRole("button", { name: "Mark as tried" }));

  expect(await screen.findByRole("button", { name: "Tried ✓" })).toBeTruthy();
  expect(updateSavedRestaurantTried).toHaveBeenCalledWith(
    "user-1",
    "restaurant-1",
    true
  );

  fireEvent.click(screen.getByRole("button", { name: "Tried" }));
  expect(screen.getByText("Brunch")).toBeTruthy();

  fireEvent.click(screen.getByRole("button", { name: "Not tried" }));
  expect(screen.queryByText("Brunch")).toBeNull();
});

test("removes a restaurant from the saved list", async () => {
  unsaveRestaurant.mockResolvedValue(undefined);

  render(<WantToTry openRestaurant={jest.fn()} />);

  expect(await screen.findByText("Brunch")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Remove" }));

  await waitFor(() => {
    expect(screen.queryByText("Brunch")).toBeNull();
  });

  expect(unsaveRestaurant).toHaveBeenCalledWith("user-1", "restaurant-1");
  expect(screen.getByText(/You haven't saved any restaurants yet/)).toBeTruthy();
});