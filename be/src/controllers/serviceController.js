const { query } = require('../config/db');

const list = async (req, res, next) => {
  try {
    const result = await query(
      'SELECT id, name, category, price, duration, description FROM services ORDER BY id DESC'
    );
    return res.json(result.recordset);
  } catch (err) {
    return next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const result = await query(
      'SELECT id, name, category, price, duration, description FROM services WHERE id = @id',
      { id }
    );
    if (result.recordset.length === 0) {
      return res.status(404).json({ message: 'Service not found' });
    }
    return res.json(result.recordset[0]);
  } catch (err) {
    return next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const { name, category, price, duration, description } = req.body || {};
    if (!name) {
      return res.status(400).json({ message: 'Name is required' });
    }
    const result = await query(
      `INSERT INTO services (name, category, price, duration, description)
       OUTPUT INSERTED.id, INSERTED.name, INSERTED.category, INSERTED.price, INSERTED.duration, INSERTED.description
       VALUES (@name, @category, @price, @duration, @description)`,
      {
        name,
        category: category || null,
        price: price ? parseInt(price, 10) : null,
        duration: duration ? parseInt(duration, 10) : null,
        description: description || null
      }
    );
    return res.status(201).json(result.recordset[0]);
  } catch (err) {
    return next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { name, category, price, duration, description } = req.body || {};
    const result = await query(
      `UPDATE services
       SET name = @name, category = @category, price = @price, duration = @duration, description = @description
       OUTPUT INSERTED.id, INSERTED.name, INSERTED.category, INSERTED.price, INSERTED.duration, INSERTED.description
       WHERE id = @id`,
      {
        id,
        name: name || null,
        category: category || null,
        price: price ? parseInt(price, 10) : null,
        duration: duration ? parseInt(duration, 10) : null,
        description: description || null
      }
    );
    if (result.recordset.length === 0) {
      return res.status(404).json({ message: 'Service not found' });
    }
    return res.json(result.recordset[0]);
  } catch (err) {
    return next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const result = await query('DELETE FROM services OUTPUT DELETED.id WHERE id = @id', { id });
    if (result.recordset.length === 0) {
      return res.status(404).json({ message: 'Service not found' });
    }
    return res.json({ id: result.recordset[0].id });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  list,
  getById,
  create,
  update,
  remove
};
