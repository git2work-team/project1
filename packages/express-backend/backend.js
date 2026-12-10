// backend.js
import connectDB from "./db.js";
import { checkJwtSecret } from "./check-env.js";
import app from "./app.js";

const port = process.env.PORT || 8000;

async function startServer() {
  try {
    checkJwtSecret();
    await connectDB();
    app.listen(port, () => {
      console.log(`Example app listening at http://localhost:${port}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

startServer();
