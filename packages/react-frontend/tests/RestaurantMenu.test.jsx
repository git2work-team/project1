import React from "react";
import { jest, test, expect, afterEach } from "@jest/globals";
import { render, screen, fireEvent } from "@testing-library/react";
import { saveCurrentUser, logOut } from "../src/auth.js";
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
  logOut();
});

// The menu for the restaurant, and the logged in user's saved profile
function mockMenuAndUser(items, dietaryRestrictions) {
  globalThis.fetch = jest.fn(async (url) => ({
    ok: true,
    status: 200,
    json: async () => (url.includes("/users/") ? { _id: "u1", dietaryRestrictions } : items),
  }));
}

function logIn() {
  saveCurrentUser({ token: "t", user: { _id: "u1", fullName: "Ann", email: "a@b.com" } });
}

const menu = [
  { _id: "m1", name: "Veggie Wrap", price: 8, restrictions: ["Vegetarian", "Spicy"] },
  { _id: "m2", name: "Tofu Bowl", price: 9, restrictions: ["Vegan", "Gluten-Free"] },
  { _id: "m3", name: "Cheeseburger", price: 10, restrictions: [] },
];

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

test("shows the dietary tags under the description, separated by commas, in a fixed order", async () => {
  mockFetch(200, [
    {
      _id: "m1",
      name: "Wrap",
      price: 8,
      description: "Tasty",
      restrictions: ["Spicy", "Gluten-Free", "Vegetarian"],
    },
  ]);
  render(<RestaurantMenu restaurantId="r1" />);

  expect(await screen.findByText("Vegetarian, Gluten-Free, Spicy")).toBeTruthy();
});

test("a logged out visitor sees every item and no diet button", async () => {
  mockFetch(200, menu);
  render(<RestaurantMenu restaurantId="r1" />);

  expect(await screen.findByText("Cheeseburger")).toBeTruthy();
  expect(screen.getByText("Veggie Wrap")).toBeTruthy();
  expect(screen.queryByRole("button", { name: /my diet|all items/i })).toBeNull();
});

test("a user with no restrictions sees every item and no diet button", async () => {
  logIn();
  mockMenuAndUser(menu, []);
  render(<RestaurantMenu restaurantId="r1" />);

  expect(await screen.findByText("Cheeseburger")).toBeTruthy();
  expect(screen.queryByRole("button", { name: /my diet|all items/i })).toBeNull();
});

test("hides items that do not match the user's restrictions and counts them", async () => {
  logIn();
  mockMenuAndUser(menu, ["Gluten-Free"]);
  render(<RestaurantMenu restaurantId="r1" />);

  expect(await screen.findByText("Tofu Bowl")).toBeTruthy();
  expect(screen.queryByText("Veggie Wrap")).toBeNull();
  expect(screen.queryByText("Cheeseburger")).toBeNull();
  expect(screen.getByText("2 items hidden")).toBeTruthy();
});

test("a vegetarian also sees vegan items, but a vegan does not see vegetarian-only items", async () => {
  logIn();
  mockMenuAndUser(menu, ["Vegetarian"]);
  const { unmount } = render(<RestaurantMenu restaurantId="r1" />);

  expect(await screen.findByText("Veggie Wrap")).toBeTruthy();
  expect(screen.getByText("Tofu Bowl")).toBeTruthy();
  expect(screen.queryByText("Cheeseburger")).toBeNull();
  unmount();

  mockMenuAndUser(menu, ["Vegan"]);
  render(<RestaurantMenu restaurantId="r1" />);

  expect(await screen.findByText("Tofu Bowl")).toBeTruthy();
  expect(screen.queryByText("Veggie Wrap")).toBeNull();
});

test("the pill shows every item again, and switches back", async () => {
  logIn();
  mockMenuAndUser(menu, ["Vegan"]);
  render(<RestaurantMenu restaurantId="r1" />);

  fireEvent.click(await screen.findByRole("button", { name: "Matching my diet ✓" }));
  expect(screen.getByText("Cheeseburger")).toBeTruthy();
  expect(screen.getByText("Veggie Wrap")).toBeTruthy();

  fireEvent.click(screen.getByRole("button", { name: "Showing all items" }));
  expect(screen.queryByText("Cheeseburger")).toBeNull();
});

test("says so when no item matches, and the pill is still there to show all", async () => {
  logIn();
  mockMenuAndUser([menu[2]], ["Vegan"]);
  render(<RestaurantMenu restaurantId="r1" />);

  expect(await screen.findByText(/No items match your dietary restrictions/)).toBeTruthy();
  expect(screen.getByRole("button", { name: "Matching my diet ✓" })).toBeTruthy();
});

test("shows the whole menu with a note if the user's restrictions can't be loaded", async () => {
  logIn();
  globalThis.fetch = jest.fn(async (url) =>
    url.includes("/users/")
      ? { ok: false, status: 500, json: async () => ({ error: "down" }) }
      : { ok: true, status: 200, json: async () => menu }
  );
  render(<RestaurantMenu restaurantId="r1" />);

  expect(await screen.findByText("Cheeseburger")).toBeTruthy();
  expect(screen.getByText(/Could not load your dietary restrictions/)).toBeTruthy();
});
