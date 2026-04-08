const bcrypt = require('bcryptjs');
const { query } = require('../config/db');

const list = async (req, res, next) => {
  try {
    const role = req.query.role || null;
    const result = await query(
      `SELECT id, username, role, name, email, phone, specialization, join_date AS joinDate
       FROM users
       WHERE @role IS NULL OR role = @role
       ORDER BY id DESC`,
      { role }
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
      'SELECT id, username, role, name, email, phone, specialization, join_date AS joinDate FROM users WHERE id = @id',
      { id }
    );
    if (result.recordset.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    return res.json(result.recordset[0]);
  } catch (err) {
    return next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const { username, password, role, name, email, phone, specialization, joinDate } = req.body || {};
    if (!username || !password || !role || !name) {
      return res.status(400).json({ message: 'username, password, role, name are required' });
    }
    const existing = await query('SELECT id FROM users WHERE username = @username', { username });
    if (existing.recordset.length > 0) {
      return res.status(409).json({ message: 'Username already exists' });
    }
    const hash = await bcrypt.hash(password, 10);
    const result = await query(
      `INSERT INTO users (username, password_hash, role, name, email, phone, specialization, join_date)
       OUTPUT INSERTED.id, INSERTED.username, INSERTED.role, INSERTED.name, INSERTED.email, INSERTED.phone, INSERTED.specialization, INSERTED.join_date AS joinDate
       VALUES (@username, @passwordHash, @role, @name, @email, @phone, @specialization, @joinDate)`,
      {
        username,
        passwordHash: hash,
        role,
        name,
        email: email || null,
        phone: phone || null,
        specialization: specialization || null,
        joinDate: joinDate || null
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
    const { password, role, name, email, phone, specialization, joinDate } = req.body || {};

    const updates = {
      id,
      role: role || null,
      name: name || null,
      email: email || null,
      phone: phone || null,
      specialization: specialization || null,
      joinDate: joinDate || null,
      passwordHash: null
    };

    if (password) {
      updates.passwordHash = await bcrypt.hash(password, 10);
    }

    const result = await query(
      `UPDATE users
       SET role = @role,
           name = @name,
           email = @email,
           phone = @phone,
           specialization = @specialization,
           join_date = @joinDate,
           password_hash = COALESCE(@passwordHash, password_hash)
       OUTPUT INSERTED.id, INSERTED.username, INSERTED.role, INSERTED.name, INSERTED.email, INSERTED.phone, INSERTED.specialization, INSERTED.join_date AS joinDate
       WHERE id = @id`,
      updates
    );

    if (result.recordset.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.json(result.recordset[0]);
  } catch (err) {
    return next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const result = await query('DELETE FROM users OUTPUT DELETED.id WHERE id = @id', { id });
    if (result.recordset.length === 0) {
      return res.status(404).json({ message: 'User not found' });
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
