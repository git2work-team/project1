import React from "react";
import { expect, jest, test } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const getRestaurants = jest.fn();

jest.unstable_mockModule("../src/api.js", () => ({ getRestaurants }));
jest.unstable_mockModule("../src/Homepage.css", () => ({}));
jest.unstable_mockModule("../src/RestaurantCard.jsx", () => ({
  default: () => null,
}));
const { default: Homepage } = await import("../src/Homepage.jsx");

test("shows a 'no restaurants available yet' message when there arw no restaurants", async () => {
  getRestaurants.mockResolvedValue([]);
  render(<Homepage />);
  expect(await screen.findByText("No restaurants available yet.")).toBeTruthy();
});

test("scrolls through the featured restaurants", async () => {
  const user = userEvent.setup();
  getRestaurants.mockResolvedValue([
    { _id: "1", name: "Campus Market", rating: 5 },
    { _id: "2", name: "Vista Grande", rating: 4 },
  ]);
  render(<Homepage />);
  await screen.findByRole("heading", { name: "Find out what you like" });
  await user.click(screen.getByRole("button", { name: "Next spot" }));
  expect(screen.getAllByRole("heading", { name: "Discover top rated spots in SLO" })).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Previous spot" }));
  expect(screen.getByRole("heading", { name: "Find out what you like" })).toBeTruthy();
});

test("does not submit anything if the search bar is empty and submits if user enters something", async () => {
  const user = userEvent.setup();
  const onSearch = jest.fn();
  getRestaurants.mockResolvedValue([]);
  render(<Homepage onSearch={onSearch} />);

  await screen.findByText("No restaurants available yet.");
  const search = screen.getByPlaceholderText("Search restaurants, cuisines...");

  await user.type(search, "   {Enter}");
  expect(onSearch).not.toHaveBeenCalled();

  await user.clear(search);
  await user.type(search, "pizza{Enter}");
  expect(onSearch).toHaveBeenCalledWith("pizza");
});

test("shows an error when restaurants fail to load", async () => {
  getRestaurants.mockRejectedValue(new Error("Request failed"));
  render(<Homepage />);

  const alert = await screen.findByRole("alert");
  expect(alert.textContent).toBe(
    "Could not load top-rated restaurants. Try refreshing the page."
  );
});