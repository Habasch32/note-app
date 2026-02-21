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

pageRouter.get('/', async (req, res, next) => {
  try {
    const { sectionId } = req.query;
    const pages = await prisma.page.findMany({
      where: sectionId ? { sectionId: String(sectionId) } : undefined,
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
    const page = await prisma.page.findUnique({
      where: { id: req.params.id },
    });
    if (!page) {
      res.status(404).json({ error: 'Page not found' });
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
    await prisma.page.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});
