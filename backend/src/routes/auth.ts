import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import prisma from '../lib/prisma';
import { z } from 'zod';
import { JWT_SECRET } from '../middleware/auth';

export const authRouter = Router();

const authSchema = z.object({
  username: z.string().min(3).max(50),
  password: z.string().min(4).max(200),
});

function createToken(userId: string): string {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '7d' });
}

authRouter.post('/register', async (req, res, next) => {
  try {
    const data = authSchema.parse(req.body);

    const existing = await prisma.user.findUnique({ where: { username: data.username } });
    if (existing) {
      res.status(409).json({ error: 'Benutzername bereits vergeben' });
      return;
    }

    const hash = await bcrypt.hash(data.password, 10);
    const user = await prisma.user.create({
      data: { username: data.username, password: hash },
    });

    const token = createToken(user.id);
    res.status(201).json({ token, user: { id: user.id, username: user.username } });
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: 'Benutzername (min. 3 Zeichen) und Passwort (min. 4 Zeichen) erforderlich' });
      return;
    }
    next(err);
  }
});

authRouter.post('/login', async (req, res, next) => {
  try {
    const data = authSchema.parse(req.body);

    const user = await prisma.user.findUnique({ where: { username: data.username } });
    if (!user) {
      res.status(401).json({ error: 'Benutzername oder Passwort falsch' });
      return;
    }

    const valid = await bcrypt.compare(data.password, user.password);
    if (!valid) {
      res.status(401).json({ error: 'Benutzername oder Passwort falsch' });
      return;
    }

    const token = createToken(user.id);
    res.json({ token, user: { id: user.id, username: user.username } });
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: 'Benutzername und Passwort erforderlich' });
      return;
    }
    next(err);
  }
});

authRouter.get('/me', async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Nicht authentifiziert' });
      return;
    }

    const token = header.slice(7);
    const payload = jwt.verify(token, JWT_SECRET) as { userId: string };

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, username: true },
    });

    if (!user) {
      res.status(401).json({ error: 'Benutzer nicht gefunden' });
      return;
    }

    res.json(user);
  } catch {
    res.status(401).json({ error: 'Ungültiger Token' });
  }
});
