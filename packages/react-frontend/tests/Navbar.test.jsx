import React from "react";
import { jest, test, expect, afterEach } from "@jest/globals";
import { render, screen, fireEvent, act } from "@testing-library/react";
import "@testing-library/jest-dom";
import Navbar from "../src/Navbar.jsx";
import { saveCurrentUser, updateCurrentUser, getCurrentUser, getToken } from "../src/auth.js";

const originalFetch = globalThis.fetch;

const user = {
  _id: "u1",
  fullName: "Test User",
  email: "test@example.com",
};

// simulates a logged in user
function mockLoggedInUser() {
  saveCurrentUser({
    token: "test-token",
    user,
  });

  globalThis.fetch = jest.fn(async () => ({
    ok: true,
    status: 200,
    json: async () => user,
  }));
}

afterEach(() => {
  globalThis.fetch = originalFetch;
  localStorage.clear();
});

// checks whether navigation links are displayed correctly
test("renders the navbar with correct navigation links", () => {
  render(<Navbar />);

  expect(screen.getByRole("link", { name: "SLOFoods" })).toHaveAttribute("href", "/");

  expect(screen.getByRole("link", { name: "Browse" })).toHaveAttribute("href", "/Browse");

  expect(screen.getByRole("link", { name: "Saved" })).toHaveAttribute("href", "/WantToTry");
});

// check whether the dropdown is initially closed
test("account dropdown is closed by default", () => {
  render(<Navbar />);

  const button = screen.getByRole("button", {
    name: "Account options",
  });

  expect(button).toHaveAttribute("aria-expanded", "false");
  expect(screen.queryByText("Log in")).not.toBeInTheDocument();
  expect(screen.queryByText("Settings")).not.toBeInTheDocument();
});

// check whether clicking the account button opens and closes the dropdown
test("clicking account options opens and closes the dropdown", () => {
  render(<Navbar />);

  const button = screen.getByRole("button", {
    name: "Account options",
  });

  fireEvent.click(button);

  expect(button).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByRole("link", { name: "Log in" })).toHaveAttribute("href", "/Login");

  fireEvent.click(button);

  expect(button).toHaveAttribute("aria-expanded", "false");
  expect(screen.queryByText("Log in")).not.toBeInTheDocument();
});

// checks whether logged in users see the account options
test("logged in user sees logout and settings links", () => {
  mockLoggedInUser();
  render(<Navbar />);

  fireEvent.click(screen.getByRole("button", { name: "Account options" }));

  expect(screen.getByText("Log out (Test User)")).toBeInTheDocument();

  expect(screen.getByRole("link", { name: "Settings" })).toHaveAttribute("href", "/Settings");

  expect(screen.queryByText("Log in")).not.toBeInTheDocument();
});

// checks whether updating a user's name changes the navbar
test("navbar updates when the user changes their name", () => {
  mockLoggedInUser();
  render(<Navbar />);

  fireEvent.click(screen.getByRole("button", { name: "Account options" }));

  expect(screen.getByText("Log out (Test User)")).toBeInTheDocument();

  act(() => {
    updateCurrentUser({ fullName: "Updated User" });
  });

  expect(screen.getByText("Log out (Updated User)")).toBeInTheDocument();
  expect(screen.queryByText("Log out (Test User)")).not.toBeInTheDocument();
});

// check whether logging out removes saved user and token
test("clicking logout removes the current user and token", () => {
  mockLoggedInUser();
  render(<Navbar />);

  fireEvent.click(screen.getByRole("button", { name: "Account options" }));

  fireEvent.click(screen.getByText("Log out (Test User)"));

  expect(getCurrentUser()).toBeNull();
  expect(getToken()).toBeNull();
});
