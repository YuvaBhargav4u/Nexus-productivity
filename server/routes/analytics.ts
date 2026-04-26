import { Router } from "express";
import { prisma } from "../db";

const router = Router();

router.get("/latest", async (req, res) => {
  const data = await prisma.analyticsData.findFirst({
    orderBy: { dateComputed: 'desc' }
  });
  res.json(data || { 
    financialScore: 0, 
    productivityScore: 0, 
    habitConsistencyScore: 0,
    dateComputed: new Date().toISOString()
  });

export default router;
