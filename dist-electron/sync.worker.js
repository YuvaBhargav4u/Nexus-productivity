let worker_threads = require("worker_threads");
//#region electron/workers/sync.worker.ts
var prisma = new (require("@prisma/client")).PrismaClient();
worker_threads.parentPort?.on("message", async (msg) => {
	if (msg.type === "SYNC") try {
		const tasks = await prisma.task.findMany({ where: { status: "PENDING" } });
		worker_threads.parentPort?.postMessage({
			syncedTasks: tasks.length,
			status: "SUCCESS"
		});
	} catch (error) {
		console.error("Worker Error:", error);
		worker_threads.parentPort?.postMessage({ error: "Failed to sync" });
	}
});
//#endregion
