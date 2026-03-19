import { Hono } from "hono";
import { requestLogger } from "./middleware/request-logger.js";
import health from "./routes/health.js";

const app = new Hono();

app.use("*", requestLogger);
app.route("/", health);

export default app;
