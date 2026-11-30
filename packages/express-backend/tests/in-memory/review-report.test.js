import { describe, test, expect, beforeAll, beforeEach, afterEach, afterAll } from "@jest/globals";
import User from "../../tables/user.js";
import Restaurant from "../../tables/restaurant.js";
import Review from "../../tables/review.js";
import ReviewReport from "../../tables/review-report.js";
import reviewController from "../../controllers/review-controller.js";
import { mockRes } from "../helper/mock-res.js";
import { connect, clear, close, newId } from "../helper/memory-db.js";

beforeAll(connect, 60000);
afterEach(clear);
afterAll(close);

let author;
let reporter;
let review;

// passwordHash is just a filler value, these tests never log in
// Each test starts with a review written by "author" that "reporter" can report
beforeEach(async () => {
  author = await User.create({
    fullName: "Author",
    email: "author@test.com",
    passwordHash: "not-a-real-hash",
  });
  reporter = await User.create({
    fullName: "Reporter",
    email: "reporter@test.com",
    passwordHash: "not-a-real-hash",
  });
  const restaurant = await Restaurant.create({ name: "Test Place", address: "1 Grand Ave" });
  review = await Review.create({
    userId: author._id,
    restaurantId: restaurant._id,
    rating: 4,
    description: "Good food",
  });
});

function reportRequest(userId, reviewId, body) {
  return {
    params: { id: reviewId.toString() },
    user: { id: userId.toString() },
    body,
  };
}

describe("reportReview", () => {
  test("saves a report with the reason", async () => {
    const req = reportRequest(reporter._id, review._id, { reason: "spam", details: "Ad link" });
    const res = mockRes();

    await reviewController.reportReview(req, res);

    expect(res.status).toHaveBeenCalledWith(201);
    const reports = await ReviewReport.find({ reviewId: review._id });
    expect(reports).toHaveLength(1);
    expect(reports[0].reason).toBe("spam");
    expect(reports[0].details).toBe("Ad link");
    expect(reports[0].userId.equals(reporter._id)).toBe(true);
  });

  test("rejects a reason that is not on the list", async () => {
    const req = reportRequest(reporter._id, review._id, { reason: "boring" });
    const res = mockRes();

    await reviewController.reportReview(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(await ReviewReport.countDocuments()).toBe(0);
  });

  test("returns 404 when the review does not exist", async () => {
    const req = reportRequest(reporter._id, newId(), { reason: "rude" });
    const res = mockRes();

    await reviewController.reportReview(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ error: "Review not found" });
  });

  test("returns 404 when the user was deleted", async () => {
    const req = reportRequest(newId(), review._id, { reason: "rude" });
    const res = mockRes();

    await reviewController.reportReview(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ error: "User not found" });
  });

  test("does not let you report your own review", async () => {
    const req = reportRequest(author._id, review._id, { reason: "spam" });
    const res = mockRes();

    await reviewController.reportReview(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(await ReviewReport.countDocuments()).toBe(0);
  });

  test("returns 409 when the same user reports the same review twice", async () => {
    await reviewController.reportReview(
      reportRequest(reporter._id, review._id, { reason: "spam" }),
      mockRes()
    );
    const res = mockRes();

    await reviewController.reportReview(
      reportRequest(reporter._id, review._id, { reason: "rude" }),
      res
    );

    expect(res.status).toHaveBeenCalledWith(409);
    expect(await ReviewReport.countDocuments()).toBe(1);
  });

  test("lets two different users report the same review", async () => {
    const other = await User.create({
      fullName: "Other",
      email: "other@test.com",
      passwordHash: "not-a-real-hash",
    });
    const res1 = mockRes();
    const res2 = mockRes();

    await reviewController.reportReview(
      reportRequest(reporter._id, review._id, { reason: "spam" }),
      res1
    );
    await reviewController.reportReview(
      reportRequest(other._id, review._id, { reason: "off-topic" }),
      res2
    );

    expect(res1.status).toHaveBeenCalledWith(201);
    expect(res2.status).toHaveBeenCalledWith(201);
    expect(await ReviewReport.countDocuments({ reviewId: review._id })).toBe(2);
  });
});
