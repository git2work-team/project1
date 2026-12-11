import { afterEach, expect, jest, test } from "@jest/globals";
import { createMenuItem, deleteReview, getRestaurants, uploadProfilePhoto } from "../src/api.js";

const originalFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = originalFetch;
});

test("Sends search and cuisine filters and returns the restaurants", async () => {
  const restaurants = [{ _id: "1", name: "Vista Grande" }];
  globalThis.fetch = jest.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => restaurants,
  });

  const result = await getRestaurants({
    search: "pizza",
    cuisine: ["American", "Italian"],
  });
  const [requestUrl] = globalThis.fetch.mock.calls[0];
  const url = new URL(requestUrl);
  expect(url.pathname).toBe("/restaurants");
  expect(url.searchParams.get("search")).toBe("pizza");
  expect(url.searchParams.get("cuisine")).toBe("American,Italian");
  expect(result).toEqual(restaurants);
});

test("throws the backend error when a request fails", async () => {
  globalThis.fetch = jest.fn().mockResolvedValue({
    ok: false,
    status: 500,
    json: async () => ({ error: "Could not load restaurants" }),
  });

  await expect(getRestaurants()).rejects.toThrow("Could not load restaurants");
});

test("sends menu item details in a POST request", async () => {
  const item = { name: "Veggie Burger", price: 9.99 };
  const savedItem = { _id: "item1", ...item };
  const fetchMock = jest.fn().mockResolvedValue({
    ok: true,
    status: 201,
    json: async () => savedItem,
  });
  globalThis.fetch = fetchMock;

  await expect(createMenuItem("r1", item)).resolves.toEqual(savedItem);

  const [url, options] = fetchMock.mock.calls[0];
  expect(new URL(url).pathname).toBe("/restaurants/r1/menu-items");
  expect(options.method).toBe("POST");
  expect(JSON.parse(options.body)).toEqual(item);
});

test("returns null when deleting a review succeeds with no content", async () => {
  const json = jest.fn();
  const fetchMock = jest.fn().mockResolvedValue({ ok: true, status: 204, json });
  globalThis.fetch = fetchMock;

  await expect(deleteReview("review1")).resolves.toBeNull();

  const [url, options] = fetchMock.mock.calls[0];
  expect(new URL(url).pathname).toBe("/reviews/review1");
  expect(options.method).toBe("DELETE");
  expect(json).not.toHaveBeenCalled();
});

test("uses the HTTP status when the error response is not JSON", async () => {
  globalThis.fetch = jest.fn().mockResolvedValue({
    ok: false,
    status: 503,
    json: jest.fn().mockRejectedValue(new SyntaxError("Invalid JSON")),
  });

  await expect(getRestaurants()).rejects.toThrow("Request failed with status 503");
});

test("uploads a profile photo and returns its URL", async () => {
  const file = new File(["photo"], "profile.jpg", { type: "image/jpeg" });
  const imageUrl = "https://example.com/profile.jpg";
  const fetchMock = jest.fn()
    .mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({
        cloud_name: "demo",
        api_key: "test-key",
        timestamp: 123,
        signature: "test-signature",
        folder: "profiles",
        allowed_formats: "jpg,png",
      }),
    })
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({ secure_url: imageUrl }),
    });
  globalThis.fetch = fetchMock;

  await expect(uploadProfilePhoto("user1", file)).resolves.toBe(imageUrl);

  const [signatureUrl, signatureOptions] = fetchMock.mock.calls[0];
  const [uploadUrl, uploadOptions] = fetchMock.mock.calls[1];

  expect(new URL(signatureUrl).pathname).toBe("/users/user1/photo-sign");
  expect(signatureOptions.method).toBe("POST");
  expect(uploadUrl).toBe("https://api.cloudinary.com/v1_1/demo/image/upload");
  expect(uploadOptions.body.get("file").name).toBe("profile.jpg");
  expect(uploadOptions.body.get("allowed_formats")).toBe("jpg,png");
});

