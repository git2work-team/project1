import React from "react";
import { jest, test, expect, beforeEach } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ReportReview from "../src/ReportReview.jsx";

// Pretend a user is logged in, and fake the backend with a mock fetch
function logIn() {
  localStorage.setItem(
    "sloFoodsUser",
    JSON.stringify({ _id: "u1", fullName: "Test", email: "t@test.com" })
  );
  localStorage.setItem("sloFoodsToken", "fake-token");
}

function mockFetch(status, body) {
  globalThis.fetch = jest.fn().mockResolvedValue({
    ok: status < 400,
    status,
    json: () => Promise.resolve(body),
  });
}

beforeEach(() => {
  localStorage.clear();
});

test("asks you to sign in when nobody is logged in", async () => {
  render(<ReportReview reviewId="r1" />);

  await userEvent.click(screen.getByRole("button", { name: "Report" }));

  expect(screen.getByText("Please sign in to report a review")).toBeTruthy();
  expect(screen.queryByRole("combobox")).toBeNull();
});

test("sends the reason and details, then says thanks", async () => {
  logIn();
  mockFetch(201, {});
  render(<ReportReview reviewId="r1" />);

  await userEvent.click(screen.getByRole("button", { name: "Report" }));
  await userEvent.selectOptions(screen.getByRole("combobox"), "rude");
  await userEvent.type(screen.getByRole("textbox"), "Mean comment");
  await userEvent.click(screen.getByRole("button", { name: "Send report" }));

  const [url, options] = globalThis.fetch.mock.calls[0];
  expect(url).toMatch(/\/reviews\/r1\/report$/);
  expect(options.method).toBe("POST");
  expect(JSON.parse(options.body)).toEqual({ reason: "rude", details: "Mean comment" });
  expect(options.headers.Authorization).toBe("Bearer fake-token");
  expect(await screen.findByText("Thanks, this review was reported.")).toBeTruthy();
});

test("shows the backend error when you already reported it", async () => {
  logIn();
  mockFetch(409, { error: "You already reported this review" });
  render(<ReportReview reviewId="r1" />);

  await userEvent.click(screen.getByRole("button", { name: "Report" }));
  await userEvent.click(screen.getByRole("button", { name: "Send report" }));

  expect(await screen.findByText("You already reported this review")).toBeTruthy();
});
