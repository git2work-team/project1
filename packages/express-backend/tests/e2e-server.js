import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

// These settings are only for the local end-to-end test server.
process.env.JWT_SECRET = "e2e-test-secret-at-least-32-characters-long";
process.env.FRONTEND_URL = "http://localhost:5173";

const { default: app } = await import("../app.js");
const { default: Restaurant } = await import("../tables/restaurant.js");

let database;
let server;

try {
  // Create a temporary database instead of using the shared MongoDB database.
  database = await MongoMemoryServer.create();
  await mongoose.connect(database.getUri());

  // Add a predictable restaurant for the browser test.
  await Restaurant.create({
    name: "E2E Test Cafe",
    address: "123 Test Street, San Luis Obispo, CA",
  });

  server = app.listen(8001, () => {
    console.log("E2E test backend running at http://localhost:8001");
    console.log("Using a temporary in-memory database.");
  });
} catch (error) {
  console.error("Could not start the E2E test backend:", error.message);
  await mongoose.disconnect();
  if (database) await database.stop();
  process.exit(1);
}

async function shutdown() {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await mongoose.disconnect();
  if (database) await database.stop();
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);