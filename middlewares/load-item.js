import * as service from '../services/items.service.js';

export async function loadItem(req, res, next) {
  const item = await service.getItemById(req.params.id);
  req.item = item;
  res.locals.item = item;
  next();
}