import { Router } from 'express';
import prisma from '../lib/prisma';
import { z } from 'zod';

export const pageRouter = Router();

const createSchema = z.object({
  sectionId: z.string().min(1),
  title: z.string().optional(),
});

const updateSchema = z.object({
  title: z.string().optional(),
  content: z.any().optional(),
  plainText: z.string().optional(),
  sortOrder: z.number().int().optional(),
});

// Helper: verify page belongs to user via section → notebook → userId
async function verifyPageOwnership(pageId: string, userId: string) {
  return prisma.page.findFirst({
    where: { id: pageId, section: { notebook: { userId } } },
  });
}

pageRouter.get('/', async (req, res, next) => {
  try {
    const { sectionId } = req.query;
    const pages = await prisma.page.findMany({
      where: {
        ...(sectionId ? { sectionId: String(sectionId) } : {}),
        section: { notebook: { userId: req.userId! } },
      },
      select: {
        id: true,
        title: true,
        sectionId: true,
        sortOrder: true,
        createdAt: true,
        updatedAt: true,
        plainText: true,
      },
      orderBy: { sortOrder: 'asc' },
    });
    res.json(pages);
  } catch (err) {
    next(err);
  }
});

pageRouter.get('/:id', async (req, res, next) => {
  try {
    const page = await verifyPageOwnership(req.params.id, req.userId!);
    if (!page) {
      res.status(404).json({ error: 'Seite nicht gefunden' });
      return;
    }
    res.json(page);
  } catch (err) {
    next(err);
  }
});

pageRouter.post('/', async (req, res, next) => {
  try {
    const data = createSchema.parse(req.body);
    // Verify section belongs to user
    const section = await prisma.section.findFirst({
      where: { id: data.sectionId, notebook: { userId: req.userId! } },
    });
    if (!section) {
      res.status(404).json({ error: 'Sektion nicht gefunden' });
      return;
    }
    const maxOrder = await prisma.page.aggregate({
      where: { sectionId: data.sectionId },
      _max: { sortOrder: true },
    });
    const page = await prisma.page.create({
      data: {
        ...data,
        sortOrder: (maxOrder._max.sortOrder ?? -1) + 1,
      },
    });
    res.status(201).json(page);
  } catch (err) {
    next(err);
  }
});

pageRouter.put('/:id', async (req, res, next) => {
  try {
    const data = updateSchema.parse(req.body);
    const existing = await verifyPageOwnership(req.params.id, req.userId!);
    if (!existing) {
      res.status(404).json({ error: 'Seite nicht gefunden' });
      return;
    }
    const page = await prisma.page.update({
      where: { id: req.params.id },
      data,
    });
    res.json(page);
  } catch (err) {
    next(err);
  }
});

pageRouter.delete('/:id', async (req, res, next) => {
  try {
    const existing = await verifyPageOwnership(req.params.id, req.userId!);
    if (!existing) {
      res.status(404).json({ error: 'Seite nicht gefunden' });
      return;
    }
    await prisma.page.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});
