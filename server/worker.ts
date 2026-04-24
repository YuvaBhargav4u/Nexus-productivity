import { prisma } from "./db";


async function runDailyTasks() {
  console.log("[WORKER] Running daily tasks...");
  try {
    const budgets = await prisma.budget.findMany();
    console.log(`[WORKER] Checked ${budgets.length} budgets.`);
  } catch (error) {
    console.error("[WORKER] Error in daily tasks:", error);
  }
}

async function runWeeklyAnalytics() {
  console.log("[WORKER] Running weekly analytics...");
  try {
    const logs = await prisma.featureUsageLog.count();
    console.log(`[WORKER] Total feature usage logs: ${logs}`);
  } catch (error) {
    console.error("[WORKER] Error in weekly analytics:", error);
  }
}

export function startWorker() {
  console.log("[WORKER] Background worker started.");
  
  // Daily check (every 24 hours)
  setInterval(runDailyTasks, 24 * 60 * 60 * 1000);
  
  // Weekly analytics (every 7 days)
  setInterval(runWeeklyAnalytics, 7 * 24 * 60 * 60 * 1000);
  
  // Run once on startup
  runDailyTasks();
}
