import express from 'express';
import cors from 'cors';
import { authRouter } from './routes/auth';
import { notebookRouter } from './routes/notebooks';
import { sectionRouter } from './routes/sections';
import { pageRouter } from './routes/pages';
import { searchRouter } from './routes/search';
import { authMiddleware } from './middleware/auth';
import { errorHandler } from './middleware/errorHandler';

const app = express();

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Public routes (no auth required)
app.use('/api/auth', authRouter);

// Protected routes (auth required)
app.use('/api/notebooks', authMiddleware, notebookRouter);
app.use('/api/sections', authMiddleware, sectionRouter);
app.use('/api/pages', authMiddleware, pageRouter);
app.use('/api/search', authMiddleware, searchRouter);

app.use(errorHandler);

export default app;
