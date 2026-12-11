import React from "react";
import { jest, test, expect, beforeEach } from "@jest/globals";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";

const getCurrentUser = jest.fn();
const createReview = jest.fn();
const uploadReviewPhoto = jest.fn();

jest.unstable_mockModule("../src/auth.js", () => ({
  getCurrentUser,
}));

jest.unstable_mockModule("../src/api.js", () => ({
  createReview,
  uploadReviewPhoto,
}));

jest.unstable_mockModule("../src/Form.jsx", () => ({
  default: function MockForm({ handleSubmit }) {
    return (
      <div>
        <button
          type="button"
          onClick={() =>
            handleSubmit(
              { rating: 5, description: "Great food!" },
              [new File(["img"], "photo1.jpg", { type: "image/jpeg" })]
            )
          }
        >
          Submit Mock Review
        </button>
      </div>
    );
  },
}));

const { default: Review } = await import("../src/Review.jsx");

const sampleRestaurant = {
  _id: "rest-123",
  name: "High Street Deli",
  address: "350 High St, San Luis Obispo, CA",
};

beforeEach(() => {
  jest.clearAllMocks();
  getCurrentUser.mockReturnValue({ _id: "user-1" });
  createReview.mockResolvedValue({ _id: "rev-1" });
  uploadReviewPhoto.mockResolvedValue({});
});

test("prompts user to pick a restaurant when no restaurant is provided", () => {
  render(<Review restaurant={null} onDone={() => {}} />);

  expect(
    screen.getByText(
      "Pick a restaurant from Browse and press its review card to write a review."
    )
  ).toBeInTheDocument();
});

test("renders restaurant details and submits review with photos then calls onDone", async () => {
  const onDone = jest.fn();
  render(<Review restaurant={sampleRestaurant} onDone={onDone} />);

  expect(
    screen.getByRole("heading", { name: "High Street Deli" })
  ).toBeInTheDocument();
  expect(
    screen.getByText("350 High St, San Luis Obispo, CA")
  ).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Submit Mock Review" }));

  await waitFor(() => {
    expect(createReview).toHaveBeenCalledWith({
      rating: 5,
      description: "Great food!",
      restaurantId: "rest-123",
    });
    expect(uploadReviewPhoto).toHaveBeenCalledTimes(1);
    expect(uploadReviewPhoto).toHaveBeenCalledWith(
      "rev-1",
      expect.any(File)
    );
    expect(onDone).toHaveBeenCalledTimes(1);
  });
});

test("shows photo warning and Back to restaurant button when a photo fails to upload", async () => {
  const onDone = jest.fn();
  uploadReviewPhoto.mockRejectedValueOnce(new Error("Upload failed"));

  render(<Review restaurant={sampleRestaurant} onDone={onDone} />);

  fireEvent.click(screen.getByRole("button", { name: "Submit Mock Review" }));

  expect(await screen.findByRole("status")).toHaveTextContent(
    "Your review was posted. 1 of 1 photos could not be added."
  );
  expect(onDone).not.toHaveBeenCalled();

  fireEvent.click(screen.getByRole("button", { name: "Back to restaurant" }));
  expect(onDone).toHaveBeenCalledTimes(1);
});

test("displays error message when createReview fails", async () => {
  createReview.mockRejectedValueOnce(
    new Error("You already reviewed this restaurant")
  );

  render(<Review restaurant={sampleRestaurant} onDone={() => {}} />);

  fireEvent.click(screen.getByRole("button", { name: "Submit Mock Review" }));

  expect(
    await screen.findByText("You already reviewed this restaurant")
  ).toBeInTheDocument();
});

test("does not submit review if there is no current user", async () => {
  getCurrentUser.mockReturnValue(null);

  render(<Review restaurant={sampleRestaurant} onDone={() => {}} />);

  fireEvent.click(screen.getByRole("button", { name: "Submit Mock Review" }));

  await waitFor(() => {
    expect(createReview).not.toHaveBeenCalled();
  });
});