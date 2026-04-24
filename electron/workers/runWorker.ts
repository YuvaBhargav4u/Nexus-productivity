import { Worker } from "worker_threads";
import path from "path";

export function runAnalyticsWorker() {
  return new Promise((resolve) => {
    // Determine path based on compiled output (dist-electron) or dev mode
    const workerPath = process.env.NODE_ENV === "development" 
        ? path.resolve(__dirname, "analytics.worker.js") 
        : path.resolve(__dirname, "analytics.worker.js");
        
    // Note: since this is run in node, it will require compiled .js files.
    // Vite-plugin-electron might need to be configured to compile these.
    // Assuming Vite compiles workers similarly. For now, use path.resolve as specified in doc.
    const worker = new Worker(path.resolve(__dirname, "analytics.worker.js"));

    worker.postMessage({ type: "ANALYTICS" });

    worker.on("message", (data) => {
      resolve(data);
      worker.terminate();
    });
    
    worker.on("error", (error) => {
        console.error("Worker thread error:", error);
        resolve({ error: error.message });
        worker.terminate();
    });
  });
}

export function runSyncWorker() {
    return new Promise((resolve) => {
      const worker = new Worker(path.resolve(__dirname, "sync.worker.js"));
  
      worker.postMessage({ type: "SYNC" });
  
      worker.on("message", (data) => {
        resolve(data);
        worker.terminate();
      });

      worker.on("error", (error) => {
        console.error("Worker thread error:", error);
        resolve({ error: error.message });
        worker.terminate();
      });
    });
}

export function runReportWorker(payload?: any) {
    return new Promise((resolve) => {
      const worker = new Worker(path.resolve(__dirname, "report.worker.js"));
  
      worker.postMessage({ type: "REPORT", payload });
  
      worker.on("message", (data) => {
        resolve(data);
        worker.terminate();
      });

      worker.on("error", (error) => {
        console.error("Worker thread error:", error);
        resolve({ error: error.message });
        worker.terminate();
      });
    });
}

