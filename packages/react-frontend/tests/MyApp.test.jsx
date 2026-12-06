import React from "react";
import { jest, test, expect, afterEach } from "@jest/globals";
import { render, screen, act } from "@testing-library/react";
import "@testing-library/jest-dom";
import MyApp from "../src/MyApp.jsx";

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
