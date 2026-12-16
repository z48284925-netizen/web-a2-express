import * as service from '../services/items.service.js';

export async function indexPage(req, res) {
  const result = await service.listItems(req.query);
  const items = Array.isArray(result) ? result : result.items;
  res.render('items/list', {
    title: 'Items',
    items,
    pagination: Array.isArray(result) ? null : result,
    query: req.query,
    msg: req.query.msg || '',
  });
}

export function newFormPage(req, res) {
  res.render('items/form', {
    title: 'Create Item',
    action: '/items',
    item: {},
    errors: {},
    errorMessage: '',
    isEdit: false,
  });
}

export async function createItem(req, res) {
  const created = await service.createItem(req.body);
  res.redirect(303, `/items/${created.id}?msg=created`);
}

export function showPage(req, res) {
  res.render('items/show', {
    title: req.item.title,
    item: req.item,
    msg: req.query.msg || '',
  });
}

export function editFormPage(req, res) {
  res.render('items/form', {
    title: 'Edit Item',
    action: `/items/${req.item.id}`,
    item: req.item,
    errors: {},
    errorMessage: '',
    isEdit: true,
  });
}

export async function updateItem(req, res) {
  await service.updateItem(req.item.id, req.body);
  res.redirect(303, `/items/${req.item.id}?msg=updated`);
}

export async function deleteItem(req, res) {
  await service.deleteItem(req.item.id);
  res.redirect(303, '/items?msg=deleted');
}

export async function apiList(req, res) {
  const result = await service.listItems(req.query);
  const items = Array.isArray(result) ? result : result.items;
  res.status(200).json(items);
}

export function apiGetById(req, res) {
  res.status(200).json(req.item);
}