import { Router } from "express";
import { prisma } from "../db";

const router = Router();

router.get("/", async (req, res) => {
  const data = await prisma.transaction.findMany();
  res.json(data);
});

router.post("/", async (req, res) => {
  try {
    const { amount, type, accountId } = req.body;
    const [tx, account] = await prisma.$transaction([
      prisma.transaction.create({ data: req.body }),
      prisma.account.update({
        where: { id: Number(accountId) },
        data: {
          balance: type === 'EXPENSE' ? { decrement: Number(amount) } : { increment: Number(amount) }
        }
      })
    ]);
    res.json(tx);
  } catch (error) {
    res.status(500).json({ error: "Failed to process transaction" });
  }
});

router.put("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const tx = await prisma.transaction.update({
    where: { id },
    data: req.body,
  });
  res.json(tx);
});

router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const tx = await prisma.transaction.findUnique({ where: { id } });
    if (!tx) return res.status(404).json({ error: "Not found" });

    await prisma.$transaction([
      prisma.transaction.delete({ where: { id } }),
      prisma.account.update({
        where: { id: tx.accountId },
        data: {
          balance: tx.type === 'EXPENSE' ? { increment: tx.amount } : { decrement: tx.amount }
        }
      })
    ]);

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete transaction" });
  }
});

export default router;
