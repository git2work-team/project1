import React from "react";
import { jest, test, expect, afterEach } from "@jest/globals";
import { render, screen, act } from "@testing-library/react";
import "@testing-library/jest-dom";
import MyApp from "../src/MyApp.jsx";
import userEvent from "@testing-library/user-event";
import { saveCurrentUser } from "../src/auth.js";

const originalFetch = globalThis.fetch;
const restaurant = { _id: "r1", name: "Scout Coffee", address: "1130 Garden Street" };

// GET /restaurants/r1 returns the restaurant, every other request gets []
function mockBackend() {
  const fetchMock = jest.fn(async (url) => ({
    ok: true,
    status: 200,
    json: async () => (url.endsWith("/restaurants/r1") ? restaurant : []),
  }));
  globalThis.fetch = fetchMock;
  return fetchMock;
}

afterEach(() => {
  globalThis.fetch = originalFetch;
  localStorage.clear();
  window.history.pushState({}, "", "/");
});

test("an unknown URL shows the not found page", () => {
  mockBackend();
  window.history.pushState({}, "", "/some-bad-url");
  render(<MyApp />);

  expect(screen.getByRole("heading", { name: "Page not found" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Browse restaurants" })).toHaveAttribute(
    "href",
    "/Browse"
  );
});

test("clicking a section tab keeps the restaurant on screen", async () => {
  const fetchMock = mockBackend();
  window.history.pushState({}, "", "/Browse?restaurant=r1");
  render(<MyApp />);
  await screen.findByRole("heading", { name: "Scout Coffee" });

  // A tab link only changes the #hash. The browser fires popstate for that.
  act(() => {
    window.history.pushState({}, "", "/Browse?restaurant=r1#menu");
    window.dispatchEvent(new PopStateEvent("popstate"));
  });

  expect(screen.getByRole("heading", { name: "Scout Coffee" })).toBeInTheDocument();
  expect(screen.queryByText("Loading restaurant...")).not.toBeInTheDocument();
  const restaurantCalls = fetchMock.mock.calls.filter(([url]) => url.endsWith("/restaurants/r1"));
  expect(restaurantCalls).toHaveLength(1);
});

test("going back to another page still changes the page", async () => {
  mockBackend();
  window.history.pushState({}, "", "/Browse?restaurant=r1");
  render(<MyApp />);
  await screen.findByRole("heading", { name: "Scout Coffee" });

  act(() => {
    window.history.pushState({}, "", "/some-bad-url");
    window.dispatchEvent(new PopStateEvent("popstate"));
  });

  expect(screen.getByRole("heading", { name: "Page not found" })).toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "Scout Coffee" })).not.toBeInTheDocument();
});

test("Clearing filters removes them form the URL", async () => {
  mockBackend();
  const user = userEvent.setup();
  window.history.pushState({}, "", "/Browse?search=pizza&cuisine=italian&sort=az");
  render(<MyApp />);
  await user.click(screen.getByText("Clear Filters"));

  expect(window.location.search).toBe("");
  expect(screen.getByRole("combobox")).toHaveValue("");
  expect(screen.getByPlaceholderText(/search by name/i)).toHaveValue("");
});

test("renders the login page when visiting /Login", () => {
  mockBackend();
  window.history.pushState({}, "", "/Login");
  render(<MyApp />);
  expect(screen.getByRole("button", { name: "Log In" })).toBeInTheDocument();
});

test("review page asks user to select a restaurant", () => {
  mockBackend();
  window.history.pushState({}, "", "/Review");
  render(<MyApp />);
  expect(screen.getByText(/pick a restaurant from browse/i)).toBeInTheDocument();
});

test("review route shows the selected restaurant", async () => {
  mockBackend();
  window.history.pushState({}, "", "/Review?restaurant=r1");
  render(<MyApp />);
  expect(await screen.findByRole("heading", { name: "Scout Coffee" })).toBeInTheDocument();
});

test("searching from homepage navigates to browse page", async () => {
  mockBackend();
  const user = userEvent.setup();
  window.history.pushState({}, "", "/");
  render(<MyApp />);
  const searchInput = screen.getByPlaceholderText(/search restaurants/i);
  await user.type(searchInput, "pizza{Enter}");

  expect(window.location.pathname).toBe("/Browse");
  expect(window.location.search).toBe("?search=pizza");
  expect(screen.getByRole("heading", { name: "Browse Restaurants" })).toBeInTheDocument();
});

test("selecting a sort option updates the URL", async () => {
  mockBackend();
  const user = userEvent.setup();
  window.history.pushState({}, "", "/Browse");
  render(<MyApp />);
  await user.selectOptions(screen.getByRole("combobox"), "az");
  expect(window.location.search).toBe("?sort=az");
  expect(screen.getByRole("combobox")).toHaveValue("az");
});

test("logged in user can open the review form", async () => {
  mockBackend();
  const user = userEvent.setup();
  saveCurrentUser({
    token: "test-token",
    user: { _id: "u1", fullName: "Test User" },
  });
  window.history.pushState({}, "", "/Browse?restaurant=r1");
  render(<MyApp />);
  const reviewButton = await screen.findByRole("button", {
    name: "Review Scout Coffee",
  });
  await user.click(reviewButton);
  expect(screen.getByRole("button", { name: "Post Review" })).toBeInTheDocument();
});

test("saved route opens a selected restaurant", async () => {
  mockBackend();
  window.history.pushState({}, "", "/WantToTry?restaurant=r1");
  render(<MyApp />);
  expect(
    await screen.findByRole("heading", { name: "Scout Coffee" })
  ).toBeInTheDocument();
});