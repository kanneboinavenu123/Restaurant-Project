import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import mongoose from 'mongoose';
import { createSeedInquiries, INITIAL_MENU_ITEMS } from '../shared/menuData.ts';
import type {
  CreateInquiryInput,
  InquiryStatus,
  MenuCategory,
  MenuItem,
  TableInquiry,
} from '../shared/types.ts';
import { getTodayIsoDate } from '../shared/validation.ts';
import { AdminConfigModel } from './models/AdminConfig.ts';
import { InquiryModel } from './models/Inquiry.ts';
import { MenuItemModel } from './models/MenuItem.ts';

interface LocalStoreData {
  menuItems: MenuItem[];
  inquiries: TableInquiry[];
  adminPasscodeHash: string | null;
}

const DATA_DIR =
  process.env.VERCEL === '1'
    ? path.join('/tmp', 'urban-spoon-data')
    : path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'urban-spoon-db.json');

let mode: 'mongodb' | 'local-store' = 'local-store';
let writeQueue: Promise<void> = Promise.resolve();

function generateReferenceCode(): string {
  const num = crypto.randomInt(1000, 9999);
  return `US-${num}`;
}

async function readLocalStore(): Promise<LocalStoreData> {
  try {
    const raw = await fs.readFile(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<LocalStoreData>;
    return {
      menuItems: Array.isArray(parsed.menuItems) ? parsed.menuItems : [...INITIAL_MENU_ITEMS],
      inquiries: Array.isArray(parsed.inquiries)
        ? parsed.inquiries
        : createSeedInquiries(getTodayIsoDate()),
      adminPasscodeHash: typeof parsed.adminPasscodeHash === 'string' ? parsed.adminPasscodeHash : null,
    };
  } catch {
    const initial: LocalStoreData = {
      menuItems: [...INITIAL_MENU_ITEMS],
      inquiries: createSeedInquiries(getTodayIsoDate()),
      adminPasscodeHash: null,
    };
    await writeLocalStore(initial);
    return initial;
  }
}

async function writeLocalStore(data: LocalStoreData): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tempPath = `${STORE_PATH}.${crypto.randomUUID()}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(data, null, 2), 'utf8');
  await fs.rename(tempPath, STORE_PATH);
}

function enqueueLocalWrite<T>(task: (store: LocalStoreData) => Promise<{ store: LocalStoreData; result: T }>): Promise<T> {
  const run = writeQueue.then(async () => {
    const current = await readLocalStore();
    const { store, result } = await task(current);
    await writeLocalStore(store);
    return result;
  });
  writeQueue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

export async function initializeDatabase(): Promise<'mongodb' | 'local-store'> {
  const mongoUri = process.env.MONGODB_URI?.trim();
  if (mongoUri) {
    try {
      if (mongoose.connection.readyState !== 1) {
        await mongoose.connect(mongoUri, {
          serverSelectionTimeoutMS: 5000,
        });
      }
      mode = 'mongodb';
      await seedMongoIfEmpty();
      return mode;
    } catch (error) {
      console.warn(
        'MongoDB connection failed, falling back to local persistent JSON store:',
        error instanceof Error ? error.message : String(error),
      );
    }
  }

  mode = 'local-store';
  await readLocalStore();
  return mode;
}

async function seedMongoIfEmpty(): Promise<void> {
  const menuCount = await MenuItemModel.countDocuments();
  if (menuCount === 0) {
    await MenuItemModel.insertMany(
      INITIAL_MENU_ITEMS.map((item) => ({
        slug: item.id,
        name: item.name,
        category: item.category,
        price: item.price,
        description: item.description,
        dietary: item.dietary,
        featured: Boolean(item.featured),
      })),
    );
  }

  const inquiryCount = await InquiryModel.countDocuments();
  if (inquiryCount === 0) {
    const seeds = createSeedInquiries(getTodayIsoDate());
    await InquiryModel.insertMany(
      seeds.map((inq) => ({
        referenceCode: inq.referenceCode,
        name: inq.name,
        phone: inq.phone,
        date: inq.date,
        timeSlot: inq.timeSlot,
        guests: inq.guests,
        notes: inq.notes || '',
        status: inq.status,
      })),
    );
  }
}

export function getDatabaseMode(): 'mongodb' | 'local-store' {
  return mode;
}

export async function listMenuItems(category?: MenuCategory): Promise<MenuItem[]> {
  if (mode === 'mongodb') {
    const filter = category ? { category } : {};
    const docs = await MenuItemModel.find(filter).sort({ category: 1, name: 1 }).lean();
    return docs.map((doc) => ({
      id: doc.slug || String(doc._id),
      name: doc.name,
      category: doc.category,
      price: doc.price,
      description: doc.description,
      dietary: doc.dietary,
      featured: doc.featured,
    }));
  }

  const store = await readLocalStore();
  if (!category) return store.menuItems;
  return store.menuItems.filter((item) => item.category === category);
}

export async function createTableInquiry(input: CreateInquiryInput): Promise<TableInquiry> {
  const referenceCode = generateReferenceCode();

  if (mode === 'mongodb') {
    const created = await InquiryModel.create({
      referenceCode,
      name: input.name,
      phone: input.phone,
      date: input.date,
      timeSlot: input.timeSlot,
      guests: input.guests,
      notes: input.notes || '',
      status: 'Pending',
    });

    return {
      id: String(created._id),
      referenceCode: created.referenceCode,
      name: created.name,
      phone: created.phone,
      date: created.date,
      timeSlot: created.timeSlot,
      guests: created.guests,
      notes: created.notes || '',
      status: created.status,
      createdAt: created.createdAt.toISOString(),
    };
  }

  const newInquiry: TableInquiry = {
    id: `inq-${crypto.randomUUID()}`,
    referenceCode,
    name: input.name,
    phone: input.phone,
    date: input.date,
    timeSlot: input.timeSlot,
    guests: input.guests,
    notes: input.notes || '',
    status: 'Pending',
    createdAt: new Date().toISOString(),
  };

  return enqueueLocalWrite(async (store) => {
    store.inquiries.unshift(newInquiry);
    return { store, result: newInquiry };
  });
}

export async function listTableInquiries(options?: {
  status?: InquiryStatus;
  search?: string;
}): Promise<TableInquiry[]> {
  const statusFilter = options?.status;
  const search = options?.search?.trim().toLowerCase() || '';

  if (mode === 'mongodb') {
    const query: Record<string, unknown> = {};
    if (statusFilter) {
      query.status = statusFilter;
    }
    const docs = await InquiryModel.find(query).sort({ createdAt: -1 }).lean();
    const mapped: TableInquiry[] = docs.map((doc) => ({
      id: String(doc._id),
      referenceCode: doc.referenceCode,
      name: doc.name,
      phone: doc.phone,
      date: doc.date,
      timeSlot: doc.timeSlot,
      guests: doc.guests,
      notes: doc.notes || '',
      status: doc.status,
      createdAt: new Date(doc.createdAt).toISOString(),
    }));
    if (!search) return mapped;
    return mapped.filter(
      (inq) =>
        inq.name.toLowerCase().includes(search) ||
        inq.phone.toLowerCase().includes(search) ||
        inq.referenceCode.toLowerCase().includes(search),
    );
  }

  const store = await readLocalStore();
  const sorted = [...store.inquiries].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return sorted.filter((inq) => {
    if (statusFilter && inq.status !== statusFilter) return false;
    if (!search) return true;
    return (
      inq.name.toLowerCase().includes(search) ||
      inq.phone.toLowerCase().includes(search) ||
      inq.referenceCode.toLowerCase().includes(search)
    );
  });
}

export async function updateInquiryStatus(
  id: string,
  status: InquiryStatus,
): Promise<TableInquiry | null> {
  if (mode === 'mongodb') {
    if (!mongoose.isValidObjectId(id)) return null;
    const updated = await InquiryModel.findByIdAndUpdate(
      id,
      { $set: { status } },
      { new: true },
    ).lean();
    if (!updated) return null;
    return {
      id: String(updated._id),
      referenceCode: updated.referenceCode,
      name: updated.name,
      phone: updated.phone,
      date: updated.date,
      timeSlot: updated.timeSlot,
      guests: updated.guests,
      notes: updated.notes || '',
      status: updated.status,
      createdAt: new Date(updated.createdAt).toISOString(),
    };
  }

  return enqueueLocalWrite(async (store) => {
    const idx = store.inquiries.findIndex((item) => item.id === id);
    if (idx === -1) {
      return { store, result: null };
    }
    const updated: TableInquiry = {
      ...store.inquiries[idx],
      status,
    };
    store.inquiries[idx] = updated;
    return { store, result: updated };
  });
}

export async function deleteInquiryById(id: string): Promise<boolean> {
  if (mode === 'mongodb') {
    if (!mongoose.isValidObjectId(id)) return false;
    const deleted = await InquiryModel.findByIdAndDelete(id).lean();
    return Boolean(deleted);
  }

  return enqueueLocalWrite(async (store) => {
    const initialLen = store.inquiries.length;
    store.inquiries = store.inquiries.filter((item) => item.id !== id);
    return { store, result: store.inquiries.length < initialLen };
  });
}

export async function getStoredAdminPasscodeHash(): Promise<string | null> {
  if (mode === 'mongodb') {
    const doc = await AdminConfigModel.findOne({ key: 'admin_passcode' }).lean();
    return doc?.passcodeHash ?? null;
  }

  const store = await readLocalStore();
  return store.adminPasscodeHash;
}

export async function claimAdminPasscodeHash(passcodeHash: string): Promise<boolean> {
  if (mode === 'mongodb') {
    const existing = await AdminConfigModel.findOne({ key: 'admin_passcode' }).lean();
    if (existing) return false;
    try {
      await AdminConfigModel.create({ key: 'admin_passcode', passcodeHash });
      return true;
    } catch {
      return false;
    }
  }

  return enqueueLocalWrite(async (store) => {
    if (store.adminPasscodeHash) {
      return { store, result: false };
    }
    store.adminPasscodeHash = passcodeHash;
    return { store, result: true };
  });
}
