import React from "react";
import { jest, test, expect, beforeEach } from "@jest/globals";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";

const loginUser = jest.fn();
const saveCurrentUser = jest.fn();

jest.unstable_mockModule("../src/api.js", () => ({
  loginUser,
}));

jest.unstable_mockModule("../src/auth.js", () => ({
  saveCurrentUser,
}));

jest.unstable_mockModule("../src/GoogleButton.jsx", () => ({
  default: function MockGoogleButton() {
    return <button type="button">Continue with Google</button>;
  },
}));

const { default: Login } = await import("../src/Login.jsx");

beforeEach(() => {
  jest.clearAllMocks();
});

test("renders login form fields and buttons", () => {
  render(<Login />);

  expect(screen.getByRole("heading", { name: "SLO Foods" })).toBeInTheDocument();
  expect(screen.getByLabelText("Email:")).toBeInTheDocument();
  expect(screen.getByLabelText("Password:")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Log In" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Sign Up" })).toBeInTheDocument();
});

test("shows an error when submitting empty fields", () => {
  render(<Login />);

  fireEvent.click(screen.getByRole("button", { name: "Log In" }));

  expect(screen.getByText("Enter your email and password")).toBeInTheDocument();
  expect(loginUser).not.toHaveBeenCalled();
});

test("shows a message when clicking Reset", () => {
  render(<Login />);

  fireEvent.click(screen.getByRole("button", { name: "Reset" }));

  expect(
    screen.getByText("Password reset isn't set up yet")
  ).toBeInTheDocument();
});

test("calls loginUser and saveCurrentUser on valid submit", async () => {
  const mockUser = { email: "user@example.com" };
  loginUser.mockResolvedValueOnce(mockUser);

  render(<Login />);

  fireEvent.change(screen.getByLabelText("Email:"), {
    target: { value: "user@example.com" },
  });
  fireEvent.change(screen.getByLabelText("Password:"), {
    target: { value: "password123" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Log In" }));

  await waitFor(() => {
    expect(loginUser).toHaveBeenCalledWith("user@example.com", "password123");
    expect(saveCurrentUser).toHaveBeenCalledWith(mockUser);
  });
});

test("displays error message when login fails", async () => {
  loginUser.mockRejectedValueOnce(new Error("Invalid credentials"));

  render(<Login />);

  fireEvent.change(screen.getByLabelText("Email:"), {
    target: { value: "user@example.com" },
  });
  fireEvent.change(screen.getByLabelText("Password:"), {
    target: { value: "wrongpass" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Log In" }));

  expect(await screen.findByText("Invalid credentials")).toBeInTheDocument();
});