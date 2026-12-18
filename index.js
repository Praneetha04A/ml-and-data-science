// index.js
// Main Backend Entry Point
// BS-VF-2026

import "dotenv/config";
import app from "./server.js";
import {
  connectDB,
  disconnectDB
} from "./db.js";

const PORT = Number(process.env.PORT) || 5000;

let server;

const startServer = async () => {
  try {
    await connectDB();

    server = app.listen(PORT, () => {
      console.log(
        `Bluestock API running on port ${PORT}`
      );
    });

  } catch (error) {
    console.error(
      "Application startup failed:",
      error
    );

    process.exit(1);
  }
};

const shutdown = async (signal) => {
  console.log(`${signal} received. Shutting down.`);

  if (server) {
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  } else {
    await disconnectDB();
    process.exit(0);
  }
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

process.on("unhandledRejection", (error) => {
  console.error("Unhandled rejection:", error);
  shutdown("UNHANDLED_REJECTION");
});

startServer();

