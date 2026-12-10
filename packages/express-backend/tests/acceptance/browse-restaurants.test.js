// Acceptance tests for features/browse-restaurants.feature
import { describe, test, expect, beforeAll, afterEach, afterAll } from "@jest/globals";
import request from "supertest";
import app from "../../app.js";
import Restaurant from "../../tables/restaurant.js";
import Review from "../../tables/review.js";
import { connect, clear, close, newId } from "../helper/memory-db.js";

beforeAll(connect, 60000);
afterEach(clear);
afterAll(close);

// Three restaurants. Only Firestone Grill has reviews (5 and 4, so the rating is 4.5).
async function seedRestaurants() {
  const firestone = await Restaurant.create({
    name: "Firestone Grill",
    address: "1001 Higuera St",
  });
  await Restaurant.create({ name: "Woodstock's Pizza", address: "1000 Higuera St" });
  await Restaurant.create({ name: "Splash Cafe", address: "197 Pomeroy Ave" });
  await Review.create([
    { userId: newId(), restaurantId: firestone._id, rating: 5, description: "Great tri-tip" },
    { userId: newId(), restaurantId: firestone._id, rating: 4, description: "Long line" },
  ]);
}

describe("Feature: Browse restaurants", () => {
  test("Scenario: A visitor asks for the restaurant list", async () => {
    // Given there are restaurants with reviews
    await seedRestaurants();

    // When I ask for the restaurant list
    const res = await request(app).get("/restaurants");

    // Then I get every restaurant back
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(3);
    // And each restaurant shows its name, rating and number of reviews
    for (const restaurant of res.body) {
      expect(typeof restaurant.name).toBe("string");
      expect(typeof restaurant.rating).toBe("number");
      expect(typeof restaurant.reviewsNumber).toBe("number");
    }
    const firestone = res.body.find((r) => r.name === "Firestone Grill");
    expect(firestone.rating).toBe(4.5);
    expect(firestone.reviewsNumber).toBe(2);
    const splash = res.body.find((r) => r.name === "Splash Cafe");
    expect(splash.rating).toBe(0);
    expect(splash.reviewsNumber).toBe(0);
  });

  test("Scenario: A visitor searches restaurants by name", async () => {
    // Given there are restaurants with different names
    await seedRestaurants();

    // When I search for part of one restaurant's name
    const res = await request(app).get("/restaurants").query({ search: "fire" });

    // Then I only get the restaurants that match
    expect(res.status).toBe(200);
    expect(res.body.map((r) => r.name)).toEqual(["Firestone Grill"]);
  });
});
