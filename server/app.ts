import express from "express";
import cors from "cors";

import transactions from "./routes/transactions";
import tasks from "./routes/tasks";
import accounts from "./routes/accounts";
import categories from "./routes/categories";
import budgets from "./routes/budgets";
import investments from "./routes/investments";
import habits from "./routes/habits";
import notes from "./routes/notes";
import featureUsage from "./routes/featureUsage";

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get("/health", (_, res) => {
    res.json({ status: "ok" });
  });

  app.use("/api/transactions", transactions);
  app.use("/api/tasks", tasks);
  app.use("/api/accounts", accounts);
  app.use("/api/categories", categories);
  app.use("/api/budgets", budgets);
  app.use("/api/investments", investments);
  app.use("/api/habits", habits);
  app.use("/api/notes", notes);
  app.use("/api/feature-usage", featureUsage);

  return app;
}
