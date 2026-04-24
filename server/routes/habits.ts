import { Router } from "express";
import { prisma } from "../db";

const router = Router();

router.get("/templates", async (req, res) => {
  const data = await prisma.habitTemplate.findMany();
  res.json(data);
});

router.post("/templates", async (req, res) => {
  const data = await prisma.habitTemplate.create({
    data: req.body,
  });
  res.json(data);
});

router.delete("/templates/:id", async (req, res) => {
  const id = Number(req.params.id);
  await prisma.habitTemplate.delete({
    where: { id },
  });
  res.json({ success: true });
});

router.get("/logs", async (req, res) => {
  const data = await prisma.habitLog.findMany();
  res.json(data);
});

router.post("/logs", async (req, res) => {
  const data = await prisma.habitLog.create({
    data: {
      ...req.body,
      date: new Date(req.body.date)
    },
  });
  res.json(data);
});

router.put("/logs/:id", async (req, res) => {
  const id = Number(req.params.id);
  const data = await prisma.habitLog.update({
    where: { id },
    data: req.body,
  });
  res.json(data);
});

export default router;
