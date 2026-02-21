import { Router } from 'express';
import prisma from '../lib/prisma';

export const searchRouter = Router();

searchRouter.get('/', async (req, res, next) => {
  try {
    const q = String(req.query.q || '').trim();
    if (!q) {
      res.json([]);
      return;
    }

    const pages = await prisma.page.findMany({
      where: {
        section: { notebook: { userId: req.userId! } },
        OR: [
          { title: { contains: q, mode: 'insensitive' } },
          { plainText: { contains: q, mode: 'insensitive' } },
        ],
      },
      select: {
        id: true,
        title: true,
        plainText: true,
        sectionId: true,
        section: {
          select: {
            id: true,
            name: true,
            notebookId: true,
            notebook: {
              select: { id: true, name: true },
            },
          },
        },
        updatedAt: true,
      },
      take: 20,
      orderBy: { updatedAt: 'desc' },
    });

    const results = pages.map((page) => {
      const idx = page.plainText.toLowerCase().indexOf(q.toLowerCase());
      const start = Math.max(0, idx - 40);
      const end = Math.min(page.plainText.length, idx + q.length + 40);
      const snippet = (start > 0 ? '...' : '') + page.plainText.slice(start, end) + (end < page.plainText.length ? '...' : '');

      return {
        id: page.id,
        title: page.title,
        snippet,
        sectionId: page.sectionId,
        sectionName: page.section.name,
        notebookId: page.section.notebookId,
        notebookName: page.section.notebook.name,
      };
    });

    res.json(results);
  } catch (err) {
    next(err);
  }
});
