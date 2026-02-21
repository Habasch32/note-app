import { Router } from 'express';
import prisma from '../lib/prisma';
import { z } from 'zod';

export const sectionRouter = Router();

const createSchema = z.object({
  name: z.string().min(1).max(200),
  notebookId: z.string().min(1),
  color: z.string().optional(),
});

const updateSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  color: z.string().optional(),
  sortOrder: z.number().int().optional(),
});

sectionRouter.get('/', async (req, res, next) => {
  try {
    const { notebookId } = req.query;
    const sections = await prisma.section.findMany({
      where: {
        ...(notebookId ? { notebookId: String(notebookId) } : {}),
        notebook: { userId: req.userId! },
      },
      include: { _count: { select: { pages: true } } },
      orderBy: { sortOrder: 'asc' },
    });
    res.json(sections);
  } catch (err) {
    next(err);
  }
});

sectionRouter.post('/', async (req, res, next) => {
  try {
    const data = createSchema.parse(req.body);
    const notebook = await prisma.notebook.findFirst({
      where: { id: data.notebookId, userId: req.userId! },
    });
    if (!notebook) {
      res.status(404).json({ error: 'Notizbuch nicht gefunden' });
      return;
    }
    const maxOrder = await prisma.section.aggregate({
      where: { notebookId: data.notebookId },
      _max: { sortOrder: true },
    });
    const section = await prisma.section.create({
      data: {
        ...data,
        sortOrder: (maxOrder._max.sortOrder ?? -1) + 1,
      },
    });
    res.status(201).json(section);
  } catch (err) {
    next(err);
  }
});

sectionRouter.put('/:id', async (req, res, next) => {
  try {
    const data = updateSchema.parse(req.body);
    const existing = await prisma.section.findFirst({
      where: { id: req.params.id, notebook: { userId: req.userId! } },
    });
    if (!existing) {
      res.status(404).json({ error: 'Sektion nicht gefunden' });
      return;
    }
    const section = await prisma.section.update({
      where: { id: req.params.id },
      data,
    });
    res.json(section);
  } catch (err) {
    next(err);
  }
});

sectionRouter.delete('/:id', async (req, res, next) => {
  try {
    const existing = await prisma.section.findFirst({
      where: { id: req.params.id, notebook: { userId: req.userId! } },
    });
    if (!existing) {
      res.status(404).json({ error: 'Sektion nicht gefunden' });
      return;
    }
    await prisma.section.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});
