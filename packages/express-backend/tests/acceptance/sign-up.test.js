// Acceptance tests for features/sign-up.feature
import { describe, test, expect, beforeAll, afterEach, afterAll } from "@jest/globals";
import request from "supertest";
import bcrypt from "bcryptjs";
import app from "../../app.js";
import User from "../../tables/user.js";
import { connect, clear, close } from "../helper/memory-db.js";

process.env.JWT_SECRET = "test-secret";

beforeAll(connect, 60000);
afterEach(clear);
afterAll(close);

const NEW_USER = {
  fullName: "Musty Mustang",
  email: "mustang@calpoly.edu",
  password: "a-good-password",
};

describe("Feature: Sign up for an account", () => {
  test("Scenario: A visitor signs up with valid details", async () => {
    // Given no account exists for my email
    expect(await User.countDocuments({ email: NEW_USER.email })).toBe(0);

    // When I sign up with my name, email and a valid password
    const res = await request(app).post("/users").send(NEW_USER);

    // Then my account is created
    expect(res.status).toBe(201);
    const saved = await User.findOne({ email: NEW_USER.email }).select("+passwordHash");
    expect(saved.fullName).toBe(NEW_USER.fullName);
    // the password is stored as a hash, never as plain text
    expect(saved.passwordHash).not.toBe(NEW_USER.password);
    expect(await bcrypt.compare(NEW_USER.password, saved.passwordHash)).toBe(true);
    // And I am logged in
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe(NEW_USER.email);
  });

  test("Scenario: A visitor signs up with an email that is already registered", async () => {
    // Given an account already exists for my email
    await User.create({
      fullName: "First Person",
      email: NEW_USER.email,
      passwordHash: "existing-hash",
    });

    // When I sign up with that same email
    const res = await request(app).post("/users").send(NEW_USER);

    // Then I see an error that the email is already in use
    expect(res.status).toBe(409);
    expect(res.body.error).toBe("An account with this email already exists");
    expect(res.body.token).toBeUndefined();
    // And no new account is created
    expect(await User.countDocuments({ email: NEW_USER.email })).toBe(1);
    const existing = await User.findOne({ email: NEW_USER.email });
    expect(existing.fullName).toBe("First Person");
  });
});
