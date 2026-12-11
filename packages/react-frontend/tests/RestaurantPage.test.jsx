import React from "react";
import { jest, test, expect, afterEach } from "@jest/globals";
import { act, render, screen, fireEvent } from "@testing-library/react";
import { logOut, saveCurrentUser } from "../src/auth";

//mock CSS files and return empty object
jest.unstable_mockModule("../src/RestaurantPage.css", () => ({}));
jest.unstable_mockModule("../src/RestaurantExtras.css", () => ({}));
jest.unstable_mockModule("../src/OpenNowBadge.css", () => ({}));

//Import the component
const { default: RestaurantPage } = await import("../src/RestaurantPage");
const originalFetch = globalThis.fetch;

// Fake the backend with a mock fetch
function mockFetch(status, body) {
  globalThis.fetch = jest.fn().mockResolvedValue({
    ok: status < 400,
    status,
    json: () => Promise.resolve(body),
  });
}

afterEach(() => {
  globalThis.fetch = originalFetch;
  logOut();
});

test("displays restaurant information ans handles review button", async () => {
  mockFetch(200, []);
  const restaurant = {
    _id: "restaurant1",
    name: "Scout Coffee",
    address: "1130 Garden Street",
  };
  const onReview = jest.fn();
  render(<RestaurantPage selectedRestaurant={restaurant} onReview={onReview}></RestaurantPage>);

  expect(await screen.findByText("No menu items yet.")).toBeTruthy();
  expect(screen.getByRole("heading", { name: "Scout Coffee" })).toBeTruthy();
  expect(screen.getAllByText("1130 Garden Street").length).toBeGreaterThan(0);

  fireEvent.click(screen.getByRole("button", { name: "Write a review" }));

  expect(onReview).toHaveBeenCalledTimes(1);
  expect(onReview).toHaveBeenCalledWith(restaurant);
});

const voteRestaurant = {
  _id: "vote2",
  name: "Scout Coffee",
  address: "1133 Garden Street",
};

const review = {
  _id: "review123",
  rating: 5,
  description: "Love it!",
  createdAt: "2026-10-01",
  votes: [],
};
function mockVoteRequests(reviews=[review]) {
  const fetchMock = jest.fn(async (url) => {
    let body = [];
    if (url.includes("/reviews?")) {
      body = reviews;
    } else if (url.includes(`/reviews/${review._id}/vote`)) {
      body = {
        votes: [{ userId: "user123", vote: 1 }],
      };
    }
    return {
      ok: true,
      status: 200,
      json: async () => body,
    };
  });
  globalThis.fetch = fetchMock;
  return fetchMock;
}
test ("signed-in user can vote on a review",
  async () => {
    saveCurrentUser({
      token: "test-token",
      user: {
        _id: "user123",
        fullName: "Test user",
        email: "test@example.com",
      },
    });
    const fetchMock = mockVoteRequests();
    render(<RestaurantPage selectedRestaurant={voteRestaurant} onReview={jest.fn()} />);
    const likeButton = await screen.findByRole("button", { name: "Like (0)" });
    fireEvent.click(likeButton);
    await screen.findByRole("button", { name: "Like (1)" });
    const calls = fetchMock.mock.calls;
    const voteCall = calls.find((call) => call[0].includes("/reviews/review123/vote"));
    expect(voteCall).toBeTruthy();
    expect(voteCall[1].method).toBe("PUT");
    expect(voteCall[1].body).toBe(JSON.stringify({ userId: "user123", vote: 1 }));
  });

  test ("a signed-out user cannot vote on a review",
  async () => {
    logOut();
    const fetchMock = mockVoteRequests();
    render(<RestaurantPage selectedRestaurant={voteRestaurant} />);
    const likeButton = await screen.findByRole("button", { name: "Like (0)" });
    fireEvent.click(likeButton);
    expect(screen.getByRole("alert").textContent).toBe("Please sign in to vote");
    const voteCall = fetchMock.mock.calls.find(([url]) => url.endsWith("/vote"));
    expect(voteCall).toBeUndefined();
  });

  test("shows the reviewer's photo, or the default icon if they have none", async () => {
    const photoUrl = "https://res.cloudinary.com/demo/image/upload/profile-photos/u1/me.jpg";
    mockVoteRequests([
      { ...review, _id: "a", userId: { _id: "u1", fullName: "Ann", profileImageUrl: photoUrl } },
      { ...review, _id: "b", userId: { _id: "u2", fullName: "Bob", profileImageUrl: null } },
    ]);
    const { container } = render(<RestaurantPage selectedRestaurant={voteRestaurant} />);

    await screen.findByText("Ann");
    const reviewItems = container.querySelectorAll(".reviewItem");
    expect(reviewItems[0].querySelector(".reviewAvatar img").getAttribute("src")).toBe(photoUrl);
    expect(reviewItems[1].querySelector(".reviewAvatar img")).toBeNull();
    expect(reviewItems[1].querySelector(".reviewAvatar svg")).not.toBeNull();
  });

  test("the rating distribution percentages are added up to 100%", async () => {
    mockVoteRequests([
        { ...review, _id: "5", rating: 5 },
        { ...review, _id: "4", rating: 4},
        { ...review, _id: "3", rating: 3},
    ]);
    render(<RestaurantPage selectedRestaurant={voteRestaurant} />);

    await screen.findByText("Overall rating (3)");
    expect(screen.getAllByText("34%")).toHaveLength(1);
    expect(screen.getAllByText("33%")).toHaveLength(2);
    expect(screen.getByText("4.0 / 5")).toBeTruthy();
  })

test("shows the empty reviews message after loading reviews", async () => {
  const fetchMock = mockVoteRequests([]);

  await act(async () => {
    render(<RestaurantPage selectedRestaurant={voteRestaurant} />);
  });

  expect(fetchMock.mock.calls.some(([url]) => url.includes("/reviews?"))).toBe(true);
  expect(screen.getByText("No reviews yet.")).toBeTruthy();
});
