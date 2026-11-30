import React from "react";
import { jest, test, expect, afterEach } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import RestaurantMenu from "../src/RestaurantMenu.jsx";

// Fake the backend with a mock fetch
function mockFetch(status, body) {
  globalThis.fetch = jest.fn().mockResolvedValue({
    ok: status < 400,
    status,
    json: () => Promise.resolve(body),
  });
}

afterEach(() => {
  delete globalThis.fetch;
});

test("loads the menu for this restaurant and shows prices with two decimals", async () => {
  mockFetch(200, [
    { _id: "m1", name: "Bagel", price: 3.5, description: "Plain or everything" },
    { _id: "m2", name: "Latte", price: 5 },
  ]);
  render(<RestaurantMenu restaurantId="r1" />);

  expect(await screen.findByText("Bagel")).toBeTruthy();
  expect(screen.getByText("$3.50")).toBeTruthy();
  expect(screen.getByText("$5.00")).toBeTruthy();
  expect(screen.getByText("Plain or everything")).toBeTruthy();
  expect(globalThis.fetch.mock.calls[0][0]).toMatch(/\/restaurant\/r1\/menu-items$/);
});

test("says there are no menu items when the list is empty", async () => {
  mockFetch(200, []);
  render(<RestaurantMenu restaurantId="r1" />);

  expect(await screen.findByText("No menu items yet.")).toBeTruthy();
});

test("shows a message when the menu cannot be loaded", async () => {
  mockFetch(404, { error: "Restaurant not found" });
  render(<RestaurantMenu restaurantId="r1" />);

  expect(await screen.findByText("Could not load the menu.")).toBeTruthy();
});
