let worker_threads = require("worker_threads");
//#region electron/workers/report.worker.ts
var prisma = new (require("@prisma/client")).PrismaClient();
worker_threads.parentPort?.on("message", async (msg) => {
	if (msg.type === "REPORT") try {
		let transactions = await prisma.transaction.findMany();
		if (msg.payload && msg.payload.startDate && msg.payload.endDate) {
			const sd = new Date(msg.payload.startDate);
			const ed = new Date(msg.payload.endDate);
			ed.setHours(23, 59, 59, 999);
			transactions = transactions.filter((t) => t.date >= sd && t.date <= ed);
		}
		const accounts = await prisma.account.findMany();
		const investments = await prisma.investment.findMany();
		const income = transactions.filter((t) => t.type === "INCOME").reduce((sum, t) => sum + t.amount, 0);
		const expenses = transactions.filter((t) => t.type === "EXPENSE").reduce((sum, t) => sum + t.amount, 0);
		const netWorth = accounts.reduce((acc, curr) => acc + curr.balance, 0) + investments.reduce((acc, curr) => acc + curr.quantity * curr.price, 0);
		worker_threads.parentPort?.postMessage({
			income,
			expenses,
			netWorth,
			cashFlow: income - expenses,
			generatedAt: (/* @__PURE__ */ new Date()).toISOString()
		});
	} catch (error) {
		console.error("Worker Error:", error);
		worker_threads.parentPort?.postMessage({ error: "Failed to generate report" });
	}
});
//#endregion
