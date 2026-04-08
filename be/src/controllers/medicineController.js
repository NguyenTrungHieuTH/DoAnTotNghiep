const { query } = require('../config/db');

const list = async (req, res, next) => {
  try {
    const result = await query(
      'SELECT id, name, unit, quantity, cost_per_unit AS costPerUnit, note FROM medicines ORDER BY id DESC'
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
      'SELECT id, name, unit, quantity, cost_per_unit AS costPerUnit, note FROM medicines WHERE id = @id',
      { id }
    );
    if (result.recordset.length === 0) {
      return res.status(404).json({ message: 'Medicine not found' });
    }
    return res.json(result.recordset[0]);
  } catch (err) {
    return next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const { name, unit, quantity, costPerUnit, note } = req.body || {};
    if (!name || !unit) {
      return res.status(400).json({ message: 'Name and unit are required' });
    }
    const result = await query(
      `INSERT INTO medicines (name, unit, quantity, cost_per_unit, note)
       OUTPUT INSERTED.id, INSERTED.name, INSERTED.unit, INSERTED.quantity, INSERTED.cost_per_unit AS costPerUnit, INSERTED.note
       VALUES (@name, @unit, @quantity, @costPerUnit, @note)`,
      {
        name,
        unit,
        quantity: quantity ? parseInt(quantity, 10) : 0,
        costPerUnit: costPerUnit ? parseInt(costPerUnit, 10) : 0,
        note: note || null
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
    const { name, unit, quantity, costPerUnit, note } = req.body || {};
    const result = await query(
      `UPDATE medicines
       SET name = @name, unit = @unit, quantity = @quantity, cost_per_unit = @costPerUnit, note = @note
       OUTPUT INSERTED.id, INSERTED.name, INSERTED.unit, INSERTED.quantity, INSERTED.cost_per_unit AS costPerUnit, INSERTED.note
       WHERE id = @id`,
      {
        id,
        name: name || null,
        unit: unit || null,
        quantity: quantity !== undefined ? parseInt(quantity, 10) : null,
        costPerUnit: costPerUnit !== undefined ? parseInt(costPerUnit, 10) : null,
        note: note || null
      }
    );
    if (result.recordset.length === 0) {
      return res.status(404).json({ message: 'Medicine not found' });
    }
    return res.json(result.recordset[0]);
  } catch (err) {
    return next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const result = await query('DELETE FROM medicines OUTPUT DELETED.id WHERE id = @id', { id });
    if (result.recordset.length === 0) {
      return res.status(404).json({ message: 'Medicine not found' });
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
