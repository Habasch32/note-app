import express from 'express';
import cors from 'cors';
import { notebookRouter } from './routes/notebooks';
import { sectionRouter } from './routes/sections';
import { pageRouter } from './routes/pages';
import { searchRouter } from './routes/search';
import { errorHandler } from './middleware/errorHandler';

const app = express();

app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.use('/api/notebooks', notebookRouter);
app.use('/api/sections', sectionRouter);
app.use('/api/pages', pageRouter);
app.use('/api/search', searchRouter);

app.use(errorHandler);

export default app;
