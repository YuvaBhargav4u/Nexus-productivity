import { Router } from "express";
import { prisma } from "../db";

const router = Router();

router.get("/", async (req, res) => {
  const data = await prisma.category.findMany();
  res.json(data);
});

router.post("/", async (req, res) => {
  const data = await prisma.category.create({
    data: req.body,
  });
  res.json(data);
});

router.put("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const data = await prisma.category.update({
    where: { id },
    data: req.body,
  });
  res.json(data);
});

router.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);
  await prisma.category.delete({
    where: { id },
  });
  res.json({ success: true });
});

export default router;
