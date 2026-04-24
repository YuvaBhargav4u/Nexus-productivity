import { Router } from "express";
import { runReportWorker } from "../../electron/workers/runWorker";

const router = Router();

router.post("/generate", async (req, res) => {
  try {
    const result = await runReportWorker(req.body);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: "Failed to generate report" });
  }
});

export default router;
