import cron from "node-cron";
import { runAnalyticsWorker, runSyncWorker } from "../electron/workers/runWorker";
import { prisma } from "./db";

export function startCron() {
  // Daily at 9 AM: Budget evaluation, Habit reset checks
  cron.schedule("0 9 * * *", async () => {
    console.log("CRON: Running Daily job");
    try {
      console.log("CRON: Daily job completed");
    } catch (err) {
      console.error("CRON Error in daily job:", err);
    }
  });

  // Weekly on Sunday at midnight: Analytics computation
  cron.schedule("0 0 * * 0", async () => {
    console.log("CRON: Running Weekly analytics");
    try {
      const result = await runAnalyticsWorker();
      console.log("CRON: Weekly analytics result:", result);
    } catch (err) {
      console.error("CRON Error in weekly analytics:", err);
    }
  });

  // Startup job simulator (run every 10 mins for example, or we can just trigger it once)
  cron.schedule("*/10 * * * *", async () => {
      console.log("CRON: Running Sync Job");
      try {
          const result = await runSyncWorker();
          console.log("CRON: Sync result:", result);
      } catch (err) {
          console.error("CRON Error in sync:", err);
      }
  });

  console.log("Cron jobs initialized.");
}
