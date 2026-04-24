import { Router } from "express";
import { prisma } from "../db";

const router = Router();

router.post("/", async (req, res) => {
  const data = await prisma.goal.create({
    data: req.body,
  });
  res.json(data);
});

router.get("/", async (req, res) => {
  const data = await prisma.goal.findMany();
  res.json(data);
});

router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const data = await prisma.goal.update({
    where: { id: Number(id) },
    data: req.body,
  });
  res.json(data);
});

router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  await prisma.goal.delete({ where: { id: Number(id) } });
  res.json({ success: true });
});

export default router;
