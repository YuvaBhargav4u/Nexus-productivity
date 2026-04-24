import { parentPort } from "worker_threads";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

parentPort?.on("message", async (msg) => {
  if (msg.type === "ANALYTICS") {
    try {
      const transactions = await prisma.transaction.findMany();
      const tasks = await prisma.task.findMany();
      const habits = await prisma.habitLog.findMany();

      const totalIncome = transactions.filter(t => t.type === "INCOME").reduce((sum, t) => sum + t.amount, 0);
      const totalExpense = transactions.filter(t => t.type === "EXPENSE").reduce((sum, t) => sum + t.amount, 0);
      const financialScore = totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0;

      const completedTasks = tasks.filter(t => t.status === "DONE").length;
      const productivityScore = tasks.length > 0 ? (completedTasks / tasks.length) * 100 : 0;

      const completedHabits = habits.filter(h => h.done).length;
      const habitConsistencyScore = habits.length > 0 ? (completedHabits / habits.length) * 100 : 0;

      const data = await prisma.analyticsData.create({
        data: {
          financialScore,
          productivityScore,
          habitConsistencyScore
        }
      });

      parentPort?.postMessage(data);
    } catch (error) {
      console.error("Worker Error:", error);
      parentPort?.postMessage({ error: "Failed to process analytics" });
    }
  }
});
