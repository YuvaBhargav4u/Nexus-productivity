import { parentPort } from "worker_threads";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

parentPort?.on("message", async (msg) => {
  if (msg.type === "REPORT") {
    try {
      // Aggregate data from Transactions, Accounts, and Investments
      let transactions = await prisma.transaction.findMany();
      
      if (msg.payload && msg.payload.startDate && msg.payload.endDate) {
        const sd = new Date(msg.payload.startDate);
        const ed = new Date(msg.payload.endDate);
        // Ensure inclusive end date
        ed.setHours(23, 59, 59, 999);
        transactions = transactions.filter(t => t.date >= sd && t.date <= ed);
      }

      const accounts = await prisma.account.findMany();
      const investments = await prisma.investment.findMany();

      const income = transactions.filter(t => t.type === "INCOME").reduce((sum, t) => sum + t.amount, 0);
      const expenses = transactions.filter(t => t.type === "EXPENSE").reduce((sum, t) => sum + t.amount, 0);
      const totalAccountBalance = accounts.reduce((acc, curr) => acc + curr.balance, 0);
      const totalInvestmentValue = investments.reduce((acc, curr) => acc + (curr.quantity * curr.price), 0);
      const netWorth = totalAccountBalance + totalInvestmentValue;

      parentPort?.postMessage({
        income,
        expenses,
        netWorth,
        cashFlow: income - expenses,
        generatedAt: new Date().toISOString()
      });
    } catch (error) {
      console.error("Worker Error:", error);
      parentPort?.postMessage({ error: "Failed to generate report" });
    }
  }
});
