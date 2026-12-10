// app.js
// Builds the Express app without starting it, so tests can send requests to it with Supertest.
// backend.js imports this app, connects to the database, and starts the server.
import express from "express";
import cors from "cors";
import helmet from "helmet";
import restaurantRoutes from "./routes/restaurant-routes.js";
import menuItemRoutes from "./routes/menu-item-routes.js";
import userRoutes from "./routes/user-routes.js";
import reviewRoutes from "./routes/review-routes.js";
import reviewPhotoRoutes from "./routes/review-photo-routes.js";
import savedRestaurantRoutes from "./routes/saved-restaurant-routes.js";
import { generalLimiter } from "./middleware/rate-limit.js";

const app = express();
// on Render there is one proxy in front of the server, set TRUST_PROXY=1 there
if (process.env.TRUST_PROXY) app.set("trust proxy", Number(process.env.TRUST_PROXY));

app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "10kb" }));
app.use(generalLimiter);

app.use("/restaurants", restaurantRoutes);
app.use(menuItemRoutes);
app.use("/users", userRoutes);
app.use(savedRestaurantRoutes);
app.use("/reviews", reviewRoutes);
app.use(reviewPhotoRoutes);

app.get("/", (req, res) => {
  res.send("Hello World!");
});

export default app;
