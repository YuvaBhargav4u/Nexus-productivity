import { parentPort } from "worker_threads";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

parentPort?.on("message", async (msg) => {
  if (msg.type === "ANALYTICS") {
    try {
      const transactions = await prisma.transaction.findMany();

      const total = transactions.reduce((sum, t) => sum + t.amount, 0);

      parentPort?.postMessage({
        totalSpending: total,
      });
    } catch (error) {
      console.error("Worker Error:", error);
      parentPort?.postMessage({ error: "Failed to process analytics" });
    }
  }
});
