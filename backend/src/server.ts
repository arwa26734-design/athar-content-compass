import { createApp } from "./app.js";
import { getConfig } from "./config.js";
import { checkDatabase } from "./db.js";

const config = getConfig();
const app = createApp();

app.listen(config.serverPort, async () => {
  console.log(`ATHAR API listening on port ${config.serverPort}`);
  try {
    await checkDatabase();
    console.log("MySQL connection ready");
  } catch {
    console.error("API is running, but MySQL is not reachable. Check the DB_* environment values and run database/schema.sql.");
  }
});
