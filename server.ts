import 'dotenv/config';
import path from 'node:path';
import express from 'express';
import {
  authenticateAdminPasscode,
  getAdminSetupStatus,
  requireAdmin,
  setupInitialAdminPasscode,
} from './src/server/auth.ts';
import {
  createTableInquiry,
  deleteInquiryById,
  getDatabaseMode,
  initializeDatabase,
  listMenuItems,
  listTableInquiries,
  updateInquiryStatus,
} from './src/server/db.ts';
import type { InquiryCounts, InquiryStatus, MenuCategory } from './src/shared/types.ts';
import { isValidInquiryStatus, validateInquiryInput } from './src/shared/validation.ts';

const PORT = Number(process.env.PORT) || 3000;
const ALLOWED_CATEGORIES: readonly MenuCategory[] = ['Starters', 'Main Course', 'Beverages'];

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  await initializeDatabase();

  // Health endpoint
  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'urban-spoon-api',
      database: getDatabaseMode(),
    });
  });

  // Public menu endpoint with optional category filtering
  app.get('/api/menu', async (req, res) => {
    try {
      const categoryParam =
        typeof req.query.category === 'string' ? req.query.category.trim() : '';
      const category = ALLOWED_CATEGORIES.includes(categoryParam as MenuCategory)
        ? (categoryParam as MenuCategory)
        : undefined;
      const items = await listMenuItems(category);
      res.json({ items });
    } catch (error) {
      console.error('Failed to fetch menu:', error);
      res.status(500).json({ error: 'Unable to load menu right now.' });
    }
  });

  // Public table inquiry submission endpoint
  app.post('/api/inquiries', async (req, res) => {
    try {
      if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
        res.status(400).json({ error: 'Invalid request body.' });
        return;
      }

      const { valid, errors, sanitized } = validateInquiryInput(
        req.body as Record<string, unknown>,
      );

      if (!valid) {
        res.status(400).json({
          error: 'Please check the highlighted form fields.',
          errors,
        });
        return;
      }

      const inquiry = await createTableInquiry(sanitized);
      res.status(201).json({
        message: 'Table inquiry submitted successfully.',
        inquiry,
      });
    } catch (error) {
      console.error('Failed to create inquiry:', error);
      res.status(500).json({ error: 'Unable to submit inquiry right now.' });
    }
  });

  // Admin authentication endpoints
  app.get('/api/admin/status', async (_req, res) => {
    try {
      const status = await getAdminSetupStatus();
      res.json(status);
    } catch (error) {
      console.error('Failed to read admin status:', error);
      res.status(500).json({ error: 'Unable to check admin status.' });
    }
  });

  app.post('/api/admin/setup', async (req, res) => {
    try {
      const passcode =
        req.body && typeof req.body.passcode === 'string' ? req.body.passcode.trim() : '';
      const result = await setupInitialAdminPasscode(passcode);
      if (!result.ok) {
        res.status(400).json({ error: result.error });
        return;
      }
      res.status(201).json({ token: result.token });
    } catch (error) {
      console.error('Admin setup failed:', error);
      res.status(500).json({ error: 'Unable to complete admin setup.' });
    }
  });

  app.post('/api/admin/login', async (req, res) => {
    try {
      const passcode =
        req.body && typeof req.body.passcode === 'string' ? req.body.passcode.trim() : '';
      if (!passcode) {
        res.status(400).json({ error: 'Passcode is required.' });
        return;
      }
      const result = await authenticateAdminPasscode(passcode);
      if (!result.ok) {
        res.status(401).json({ error: result.error });
        return;
      }
      res.json({ token: result.token });
    } catch (error) {
      console.error('Admin login failed:', error);
      res.status(500).json({ error: 'Unable to sign in.' });
    }
  });

  // Protected admin inquiry management endpoints
  app.get('/api/inquiries', requireAdmin, async (req, res) => {
    try {
      const statusParam =
        typeof req.query.status === 'string' ? req.query.status.trim() : '';
      const search = typeof req.query.q === 'string' ? req.query.q.trim() : '';
      const status: InquiryStatus | undefined = isValidInquiryStatus(statusParam)
        ? statusParam
        : undefined;

      const allInquiries = await listTableInquiries();
      const counts: InquiryCounts = {
        total: allInquiries.length,
        pending: allInquiries.filter((i) => i.status === 'Pending').length,
        confirmed: allInquiries.filter((i) => i.status === 'Confirmed').length,
        seated: allInquiries.filter((i) => i.status === 'Seated').length,
        cancelled: allInquiries.filter((i) => i.status === 'Cancelled').length,
      };

      const filtered =
        status || search
          ? await listTableInquiries({ status, search })
          : allInquiries;

      res.json({ inquiries: filtered, counts });
    } catch (error) {
      console.error('Failed to list inquiries:', error);
      res.status(500).json({ error: 'Unable to load inquiries.' });
    }
  });

  app.patch('/api/inquiries/:id', requireAdmin, async (req, res) => {
    try {
      const id = typeof req.params.id === 'string' ? req.params.id.trim() : '';
      const status = req.body && typeof req.body === 'object' ? req.body.status : undefined;

      if (!id || !isValidInquiryStatus(status)) {
        res.status(400).json({ error: 'Valid inquiry ID and status are required.' });
        return;
      }

      const updated = await updateInquiryStatus(id, status);
      if (!updated) {
        res.status(404).json({ error: 'Table inquiry not found.' });
        return;
      }

      res.json({ inquiry: updated });
    } catch (error) {
      console.error('Failed to update inquiry:', error);
      res.status(500).json({ error: 'Unable to update inquiry status.' });
    }
  });

  app.delete('/api/inquiries/:id', requireAdmin, async (req, res) => {
    try {
      const id = typeof req.params.id === 'string' ? req.params.id.trim() : '';
      if (!id) {
        res.status(400).json({ error: 'Inquiry ID is required.' });
        return;
      }

      const deleted = await deleteInquiryById(id);
      if (!deleted) {
        res.status(404).json({ error: 'Table inquiry not found.' });
        return;
      }

      res.json({ deleted: true, id });
    } catch (error) {
      console.error('Failed to delete inquiry:', error);
      res.status(500).json({ error: 'Unable to delete inquiry.' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Urban Spoon server listening on http://localhost:${PORT} (${getDatabaseMode()})`);
  });
}

startServer().catch((error) => {
  console.error('Fatal server startup error:', error);
  process.exit(1);
});
