import crypto from 'node:crypto';
import * as repo from '../models/items.repository.js';

const ALLOWED_SORT_FIELDS = ['title', 'createdAt', 'updatedAt'];
const ALLOWED_ORDERS = ['asc', 'desc'];

function createHttpError(status, message, details = null) {
  const err = new Error(message);
  err.status = status;
  if (details) err.details = details;
  return err;
}

function enforceBusinessRule(data, existingId = null, allItems = []) {
  if (data.code) {
    const duplicate = allItems.find(
      (item) =>
        item.code &&
        item.code.toLowerCase() === String(data.code).trim().toLowerCase() &&
        item.id !== existingId
    );
    if (duplicate) {
      throw createHttpError(409, 'Code must be unique', {
        code: 'This code is already in use',
      });
    }
  }
}

export async function listItems(query = {}) {
  const { q, status, sort = 'createdAt', order = 'asc', page, limit } = query;

  if (sort && !ALLOWED_SORT_FIELDS.includes(sort)) {
    throw createHttpError(400, 'Invalid sort field');
  }

  if (order && !ALLOWED_ORDERS.includes(order)) {
    throw createHttpError(400, 'Invalid sort order');
  }

  let items = await repo.readAll();

  if (q && String(q).trim() !== '') {
    const needle = String(q).trim().toLowerCase();
    items = items.filter((item) =>
      Object.values(item).some((val) =>
        String(val ?? '').toLowerCase().includes(needle)
      )
    );
  }

  if (status && String(status).trim() !== '') {
    items = items.filter((item) => item.status === String(status).trim());
  }

  const direction = order === 'desc' ? -1 : 1;
  items.sort((a, b) => {
    const valA = a[sort] ?? '';
    const valB = b[sort] ?? '';
    if (typeof valA === 'number' && typeof valB === 'number') {
      return (valA - valB) * direction;
    }
    return String(valA).localeCompare(String(valB)) * direction;
  });

  if (page !== undefined || limit !== undefined) {
    const pageNum = Number(page ?? 1);
    const limitNum = Number(limit ?? 10);
    if (!Number.isInteger(pageNum) || pageNum < 1 || !Number.isInteger(limitNum) || limitNum < 1) {
      throw createHttpError(400, 'Invalid pagination parameters');
    }
    const total = items.length;
    const totalPages = Math.max(1, Math.ceil(total / limitNum));
    const start = (pageNum - 1) * limitNum;
    const paginated = items.slice(start, start + limitNum);
    return { items: paginated, page: pageNum, limit: limitNum, total, totalPages };
  }

  return items;
}

export async function getItemById(id) {
  const item = await repo.findById(id);
  if (!item) {
    throw createHttpError(404, 'Item not found');
  }
  return item;
}

export async function createItem(payload) {
  const allItems = await repo.readAll();
  enforceBusinessRule(payload, null, allItems);

  const now = new Date().toISOString();
  const newItem = {
    id: crypto.randomUUID(),
    ...payload,
    createdAt: now,
    updatedAt: now,
  };

  return repo.create(newItem);
}

export async function updateItem(id, payload) {
  const existing = await getItemById(id);
  const allItems = await repo.readAll();
  enforceBusinessRule(payload, id, allItems);

  const updated = await repo.updateById(id, {
    ...existing,
    ...payload,
  });
  return updated;
}

export async function deleteItem(id) {
  const deleted = await repo.deleteById(id);
  if (!deleted) {
    throw createHttpError(404, 'Item not found');
  }
  return true;
}