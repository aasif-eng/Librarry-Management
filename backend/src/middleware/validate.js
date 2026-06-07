export function validate(schema) {
  return (req, res, next) => {
    try {
      const parseResult = schema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ success: false, message: parseResult.error.errors.map(e => e.message).join(', ') });
      }
      req.body = parseResult.data;
      next();
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Validation middleware error' });
    }
  };
}
