const { query } = require('../config/db');

const list = async (req, res, next) => {
  try {
    const search = req.query.search ? `%${req.query.search}%` : null;
    const result = await query(
      `SELECT id, name, phone, email, address
       FROM owners
       WHERE @search IS NULL OR name LIKE @search OR phone LIKE @search OR email LIKE @search
       ORDER BY id DESC`,
      { search }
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
      'SELECT id, name, phone, email, address FROM owners WHERE id = @id',
      { id }
    );
    if (result.recordset.length === 0) {
      return res.status(404).json({ message: 'Owner not found' });
    }
    return res.json(result.recordset[0]);
  } catch (err) {
    return next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const { name, phone, email, address } = req.body || {};
    if (!name) {
      return res.status(400).json({ message: 'Name is required' });
    }
    const result = await query(
      `INSERT INTO owners (name, phone, email, address)
       OUTPUT INSERTED.id, INSERTED.name, INSERTED.phone, INSERTED.email, INSERTED.address
       VALUES (@name, @phone, @email, @address)`,
      { name, phone: phone || null, email: email || null, address: address || null }
    );
    return res.status(201).json(result.recordset[0]);
  } catch (err) {
    return next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { name, phone, email, address } = req.body || {};
    const result = await query(
      `UPDATE owners
       SET name = @name, phone = @phone, email = @email, address = @address
       OUTPUT INSERTED.id, INSERTED.name, INSERTED.phone, INSERTED.email, INSERTED.address
       WHERE id = @id`,
      {
        id,
        name: name || null,
        phone: phone || null,
        email: email || null,
        address: address || null
      }
    );
    if (result.recordset.length === 0) {
      return res.status(404).json({ message: 'Owner not found' });
    }
    return res.json(result.recordset[0]);
  } catch (err) {
    return next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const result = await query('DELETE FROM owners OUTPUT DELETED.id WHERE id = @id', { id });
    if (result.recordset.length === 0) {
      return res.status(404).json({ message: 'Owner not found' });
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
