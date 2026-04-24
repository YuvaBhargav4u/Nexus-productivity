import { createApp } from "./app";
import { startWorker } from "./worker";
import { startCron } from "./cron";

export function startServer() {
  const app = createApp();
  const PORT = 4771;

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    startWorker();
    startCron();
  });
}

// Ensure the server can run standalone if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
    startServer();
}
