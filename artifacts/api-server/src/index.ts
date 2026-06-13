import app from "./app";
import { logger } from "./lib/logger";
import { ensureOwner } from "./routes/auth";
import { initSiteSettings } from "./routes/site-settings";

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error("PORT environment variable is required but was not provided.");
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

app.listen(port, async (err) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }
  logger.info({ port }, "Server listening");
  try {
    await ensureOwner();
    logger.info("Owner account ensured");
    await initSiteSettings();
    logger.info("Site settings initialized");
  } catch (e) {
    logger.error({ e }, "Failed to ensure owner account");
  }
});
