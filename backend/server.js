import app from "./src/app.js";
import { connectDB } from "./src/config/db.js";
import { env } from "./src/config/env.js";

const startServer = async () => {
  await connectDB();

  app.listen(env.port, () => {
    console.log(`DevTrack API listening on port ${env.port}`);
  });
};

startServer().catch((error) => {
  console.error("Failed to start DevTrack API", error);
  process.exit(1);
});
