export function validate(schema) {
  return (req, res, next) => {
    const errors = {};

    for (const [field, rule] of Object.entries(schema)) {
      const value = req.body[field];
      const empty = value === undefined || value === null || String(value).trim() === '';

      if (rule.required && empty) {
        errors[field] = `${field} is required`;
        continue;
      }

      if (empty) continue;

      if (rule.type === 'string') {
        const str = String(value).trim();
        if (rule.min !== undefined && str.length < rule.min) {
          errors[field] = `${field} must be at least ${rule.min} characters`;
        } else if (rule.max !== undefined && str.length > rule.max) {
          errors[field] = `${field} must be at most ${rule.max} characters`;
        }
      } else if (rule.type === 'number' || rule.type === 'integer') {
        const num = Number(value);
        if (Number.isNaN(num) || !Number.isFinite(num)) {
          errors[field] = `${field} must be a number`;
        } else if (rule.type === 'integer' && !Number.isInteger(num)) {
          errors[field] = `${field} must be an integer`;
        } else if (rule.min !== undefined && num < rule.min) {
          errors[field] = `${field} must be >= ${rule.min}`;
        } else if (rule.max !== undefined && num > rule.max) {
          errors[field] = `${field} must be <= ${rule.max}`;
        }
      } else if (rule.type === 'date') {
        if (Number.isNaN(Date.parse(value))) {
          errors[field] = `${field} must be a valid date`;
        }
      } else if (rule.type === 'enum') {
        if (!Array.isArray(rule.values) || !rule.values.includes(String(value))) {
          errors[field] = `${field} must be one of: ${(rule.values || []).join(', ')}`;
        }
      }
    }

    if (Object.keys(errors).length > 0) {
      const err = new Error('Validation failed');
      err.status = 400;
      err.details = errors;
      return next(err);
    }

    next();
  };
}