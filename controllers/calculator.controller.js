import { calculate } from '../lib/calculator.js';

export function renderCalculator(req, res) {
  const hasParams = req.query.a !== undefined || req.query.b !== undefined || req.query.op !== undefined;
  const result = hasParams ? calculate(req.query) : null;
  res.render('calculator', { title: 'Calculator', query: req.query, result });
}

export function apiCalculate(req, res) {
  const result = calculate(req.query);
  res.status(200).json({ result });
}