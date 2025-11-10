export const validateRequest = (schema) => (req, res, next) => {
  const parseResult = schema.safeParse(req.body);
  if (!parseResult.success) {
    return res
      .status(400)
      .json({ message: parseResult.error.errors[0].message });
  }
  req.validated = parseResult.data;
  next();
};
