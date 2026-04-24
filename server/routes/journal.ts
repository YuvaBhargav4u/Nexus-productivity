import { Router } from "express";
import { prisma } from "../db";

const router = Router();

router.post("/", async (req, res) => {
  const data = await prisma.journalEntry.create({
    data: req.body,
  });
  res.json(data);
});

router.get("/", async (req, res) => {
  const data = await prisma.journalEntry.findMany({
    orderBy: { date: 'desc' }
  });
  res.json(data);
});

router.put("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const data = await prisma.journalEntry.update({
    where: { id },
    data: req.body,
  });
  res.json(data);
});

router.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);
  await prisma.journalEntry.delete({
    where: { id },
  });
  res.json({ success: true });
});

export default router;
