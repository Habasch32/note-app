import { Router } from 'express';
import prisma from '../lib/prisma';
import { z } from 'zod';

export const notebookRouter = Router();

const createSchema = z.object({
  name: z.string().min(1).max(200),
  color: z.string().optional(),
});

const updateSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  color: z.string().optional(),
  sortOrder: z.number().int().optional(),
});

notebookRouter.get('/', async (req, res, next) => {
  try {
    const notebooks = await prisma.notebook.findMany({
      where: { userId: req.userId! },
      include: {
        sections: {
          orderBy: { sortOrder: 'asc' },
          include: {
            _count: { select: { pages: true } },
          },
        },
      },
      orderBy: { sortOrder: 'asc' },
    });
    res.json(notebooks);
  } catch (err) {
    next(err);
  }
});

notebookRouter.post('/', async (req, res, next) => {
  try {
    const data = createSchema.parse(req.body);
    const maxOrder = await prisma.notebook.aggregate({
      where: { userId: req.userId! },
      _max: { sortOrder: true },
    });
    const notebook = await prisma.notebook.create({
      data: {
        ...data,
        userId: req.userId!,
        sortOrder: (maxOrder._max.sortOrder ?? -1) + 1,
      },
      include: {
        sections: true,
      },
    });
    res.status(201).json(notebook);
  } catch (err) {
    next(err);
  }
});

notebookRouter.put('/:id', async (req, res, next) => {
  try {
    const data = updateSchema.parse(req.body);
    const notebook = await prisma.notebook.update({
      where: { id: req.params.id, userId: req.userId! },
      data,
      include: { sections: true },
    });
    res.json(notebook);
  } catch (err) {
    next(err);
  }
});

notebookRouter.delete('/:id', async (req, res, next) => {
  try {
    await prisma.notebook.delete({ where: { id: req.params.id, userId: req.userId! } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});
