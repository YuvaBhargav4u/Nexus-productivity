import { Router } from "express";
import { prisma } from "../db";

const router = Router();

router.post("/", async (req, res) => {
  const data = await prisma.featureUsageLog.create({
    data: {
      featureId: req.body.featureId,
      invokedAt: new Date(req.body.invokedAt),
    },
  });
  res.json(data);
});

router.get("/", async (req, res) => {
  const data = await prisma.featureUsageLog.findMany();
  res.json(data);
});

export default router;
