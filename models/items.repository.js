import fs from 'node:fs/promises';
import path from 'node:path';

const DATA_PATH = path.resolve('data/items.json');

export async function readAll() {
  const raw = await fs.readFile(DATA_PATH, 'utf-8');
  return JSON.parse(raw);
}

export async function writeAll(items) {
  await fs.writeFile(DATA_PATH, JSON.stringify(items, null, 2), 'utf-8');
}

export async function findById(id) {
  const items = await readAll();
  return items.find((item) => item.id === id) || null;
}

export async function create(item) {
  const items = await readAll();
  items.push(item);
  await writeAll(items);
  return item;
}

export async function updateById(id, patch) {
  const items = await readAll();
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) return null;
  items[index] = { ...items[index], ...patch, updatedAt: new Date().toISOString() };
  await writeAll(items);
  return items[index];
}

export async function deleteById(id) {
  const items = await readAll();
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) return false;
  items.splice(index, 1);
  await writeAll(items);
  return true;
}