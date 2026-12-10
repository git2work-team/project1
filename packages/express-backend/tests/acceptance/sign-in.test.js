// Acceptance tests for features/sign-in.feature
import { describe, test, expect, beforeAll, afterEach, afterAll } from "@jest/globals";
import request from "supertest";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import app from "../../app.js";
import User from "../../tables/user.js";
import { connect, clear, close } from "../helper/memory-db.js";

process.env.JWT_SECRET = "test-secret";

beforeAll(connect, 60000);
afterEach(clear);
afterAll(close);

const EMAIL = "mustang@calpoly.edu";
const PASSWORD = "correct-password";

async function createAccount() {
  const passwordHash = await bcrypt.hash(PASSWORD, 10);
  return User.create({ fullName: "Musty Mustang", email: EMAIL, passwordHash });
}

describe("Feature: Sign in to an account", () => {
  test("Scenario: A user signs in with valid credentials", async () => {
    // Given I have an existing account
    const user = await createAccount();

    // When I enter my correct email and password
    const res = await request(app).post("/users/login").send({ email: EMAIL, password: PASSWORD });

    // Then I am logged in
    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(EMAIL);
    expect(res.body.user.passwordHash).toBeUndefined();
    const payload = jwt.verify(res.body.token, process.env.JWT_SECRET);
    expect(payload.id).toBe(user._id.toString());
    // the token opens a page that needs a login
    const profile = await request(app)
      .get(`/users/${user._id}`)
      .set("Authorization", `Bearer ${res.body.token}`);
    expect(profile.status).toBe(200);
    expect(profile.body.fullName).toBe("Musty Mustang");
  });

  test("Scenario: A user signs in with an incorrect password", async () => {
    // Given I have an existing account
    await createAccount();

    // When I enter my email and an incorrect password
    const res = await request(app)
      .post("/users/login")
      .send({ email: EMAIL, password: "wrong-password" });

    // Then I see an error message
    expect(res.status).toBe(401);
    expect(res.body.error).toBe("Incorrect email or password");
    // And I am not logged in
    expect(res.body.token).toBeUndefined();
    expect(res.body.user).toBeUndefined();
  });
});
