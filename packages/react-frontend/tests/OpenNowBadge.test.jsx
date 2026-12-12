import React from "react";
import { jest, test, expect, afterEach } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";

const isOpenNow = jest.fn();

jest.unstable_mockModule("../src/openNow.js", () => ({
  isOpenNow,
}));

const { default: OpenNowBadge } = await import("../src/OpenNowBadge.jsx");
afterEach(() => {
  jest.clearAllMocks();
});

// restaurant is open
test("shows Open now when restaurant is open", () => {
  isOpenNow.mockReturnValue(true);
  render(<OpenNowBadge openingHours={[]} />);
  expect(screen.getByText("Open now")).toBeInTheDocument();
  expect(screen.getByText("Open now")).toHaveClass("open");
  expect(screen.queryByText("Closed")).not.toBeInTheDocument();
});

// restaurant is closed
test("shows Closed when restaurant is closed", () => {
  isOpenNow.mockReturnValue(false);
  render(<OpenNowBadge openingHours={[]} />);
  expect(screen.getByText("Closed")).toBeInTheDocument();
  expect(screen.getByText("Closed")).toHaveClass("closed");
  expect(screen.queryByText("Open now")).not.toBeInTheDocument();
});

// restaurant has no opening hours
test("renders nothing when opening hours are unavailable", () => {
  isOpenNow.mockReturnValue(null);

  const { container } = render(<OpenNowBadge />);

  expect(container).toBeEmptyDOMElement();
});

// opening hours are passed correctly
test("passes opening hours to isOpenNow", () => {
  const hours = [
    {
      open: { day: 1, hour: 9, minute: 0 },
      close: { day: 1, hour: 17, minute: 0 },
    },
  ];
  isOpenNow.mockReturnValue(true);
  render(<OpenNowBadge openingHours={hours} />);
  expect(isOpenNow).toHaveBeenCalledWith(hours);
});