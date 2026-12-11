import React from "react";
import { jest, test, expect, beforeEach } from "@jest/globals";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";

const createUser = jest.fn();
const saveCurrentUser = jest.fn();

jest.unstable_mockModule("../src/api.js", () => ({
  createUser,
}));

jest.unstable_mockModule("../src/auth.js", () => ({
  saveCurrentUser,
}));

jest.unstable_mockModule("../src/GoogleButton.jsx", () => ({
  default: function MockGoogleButton() {
    return <button type="button">Continue with Google</button>;
  },
}));

const { default: Signup } = await import("../src/Signup.jsx");

beforeEach(() => {
  jest.clearAllMocks();
});

test("renders signup form fields and Sign Up button", () => {
  render(<Signup />);

  expect(screen.getByLabelText("Full Name:")).toBeInTheDocument();
  expect(screen.getByLabelText("Email:")).toBeInTheDocument();
  expect(screen.getByLabelText("Password:")).toBeInTheDocument();
  expect(screen.getByLabelText("Password Again:")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Sign Up" })).toBeInTheDocument();
});

test("shows error when fields are missing and clears it on input change", () => {
  render(<Signup />);

  fireEvent.click(screen.getByRole("button", { name: "Sign Up" }));
  expect(screen.getByText("Fill in all the fields")).toBeInTheDocument();
  expect(createUser).not.toHaveBeenCalled();

  fireEvent.change(screen.getByLabelText("Full Name:"), {
    target: { value: "Alex Rivera" },
  });
  expect(screen.queryByText("Fill in all the fields")).not.toBeInTheDocument();
});

test("shows error when password is shorter than 8 characters", () => {
  render(<Signup />);

  fireEvent.change(screen.getByLabelText("Full Name:"), {
    target: { value: "Alex Rivera" },
  });
  fireEvent.change(screen.getByLabelText("Email:"), {
    target: { value: "alex@example.com" },
  });
  fireEvent.change(screen.getByLabelText("Password:"), {
    target: { value: "1234567" },
  });
  fireEvent.change(screen.getByLabelText("Password Again:"), {
    target: { value: "1234567" },
  });

  fireEvent.click(screen.getByRole("button", { name: "Sign Up" }));

  expect(
    screen.getByText("Password must be at least 8 characters")
  ).toBeInTheDocument();
  expect(createUser).not.toHaveBeenCalled();
});

test("shows error when passwords do not match", () => {
  render(<Signup />);

  fireEvent.change(screen.getByLabelText("Full Name:"), {
    target: { value: "Alex Rivera" },
  });
  fireEvent.change(screen.getByLabelText("Email:"), {
    target: { value: "alex@example.com" },
  });
  fireEvent.change(screen.getByLabelText("Password:"), {
    target: { value: "password123" },
  });
  fireEvent.change(screen.getByLabelText("Password Again:"), {
    target: { value: "different123" },
  });

  fireEvent.click(screen.getByRole("button", { name: "Sign Up" }));

  expect(screen.getByText("Passwords don't match")).toBeInTheDocument();
  expect(createUser).not.toHaveBeenCalled();
});

test("calls createUser and saveCurrentUser on valid signup", async () => {
  const createdUser = {
    _id: "u2",
    fullName: "Alex Rivera",
    email: "alex@example.com",
  };
  createUser.mockResolvedValueOnce(createdUser);

  render(<Signup />);

  fireEvent.change(screen.getByLabelText("Full Name:"), {
    target: { value: "Alex Rivera" },
  });
  fireEvent.change(screen.getByLabelText("Email:"), {
    target: { value: "alex@example.com" },
  });
  fireEvent.change(screen.getByLabelText("Password:"), {
    target: { value: "password123" },
  });
  fireEvent.change(screen.getByLabelText("Password Again:"), {
    target: { value: "password123" },
  });

  fireEvent.click(screen.getByRole("button", { name: "Sign Up" }));

  await waitFor(() => {
    expect(createUser).toHaveBeenCalledWith({
      fullName: "Alex Rivera",
      email: "alex@example.com",
      password: "password123",
    });
    expect(saveCurrentUser).toHaveBeenCalledWith(createdUser);
  });
});

test("displays error message when createUser fails", async () => {
  createUser.mockRejectedValueOnce(new Error("Email already in use"));

  render(<Signup />);

  fireEvent.change(screen.getByLabelText("Full Name:"), {
    target: { value: "Alex Rivera" },
  });
  fireEvent.change(screen.getByLabelText("Email:"), {
    target: { value: "alex@example.com" },
  });
  fireEvent.change(screen.getByLabelText("Password:"), {
    target: { value: "password123" },
  });
  fireEvent.change(screen.getByLabelText("Password Again:"), {
    target: { value: "password123" },
  });

  fireEvent.click(screen.getByRole("button", { name: "Sign Up" }));

  expect(await screen.findByText("Email already in use")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Sign Up" })).toBeEnabled();
});