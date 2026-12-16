import { Router } from 'express';
import * as controller from '../controllers/items.controller.js';
import { validate } from '../middlewares/validate.js';
import { loadItem } from '../middlewares/load-item.js';

const router = Router();

const itemSchema = {
  title: { type: 'string', required: true, min: 2, max: 200 },
  status: { type: 'enum', required: true, values: ['active', 'archived'] },
  code: { type: 'string', required: true, min: 2, max: 50 },
  description: { type: 'string', required: false, max: 500 },
};

router.get('/', controller.indexPage);
router.get('/new', controller.newFormPage);
router.post('/', validate(itemSchema), controller.createItem);
router.get('/:id', loadItem, controller.showPage);
router.get('/:id/edit', loadItem, controller.editFormPage);
router.post('/:id', loadItem, validate(itemSchema), controller.updateItem);
router.post('/:id/delete', loadItem, controller.deleteItem);

export default router;