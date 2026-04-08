const { query } = require('../config/db');

const list = async (req, res, next) => {
  try {
    const status = req.query.status || null;
    const result = await query(
      `SELECT p.id, p.owner_id AS ownerId, p.pet_id AS petId, p.appointment_id AS appointmentId,
              p.amount, p.method, p.status, p.description, p.transaction_id AS transactionId,
              p.paid_at AS paidAt, p.created_at AS createdAt,
              o.name AS ownerName, pt.name AS petName
       FROM payments p
       LEFT JOIN owners o ON p.owner_id = o.id
       LEFT JOIN pets pt ON p.pet_id = pt.id
       WHERE @status IS NULL OR p.status = @status
       ORDER BY p.created_at DESC`,
      { status }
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
      `SELECT p.id, p.owner_id AS ownerId, p.pet_id AS petId, p.appointment_id AS appointmentId,
              p.amount, p.method, p.status, p.description, p.transaction_id AS transactionId,
              p.paid_at AS paidAt, p.created_at AS createdAt,
              o.name AS ownerName, pt.name AS petName
       FROM payments p
       LEFT JOIN owners o ON p.owner_id = o.id
       LEFT JOIN pets pt ON p.pet_id = pt.id
       WHERE p.id = @id`,
      { id }
    );
    if (result.recordset.length === 0) {
      return res.status(404).json({ message: 'Payment not found' });
    }
    return res.json(result.recordset[0]);
  } catch (err) {
    return next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const { ownerId, petId, appointmentId, amount, method, status, description, transactionId, paidAt } = req.body || {};
    if (!amount) {
      return res.status(400).json({ message: 'Amount is required' });
    }
    const result = await query(
      `INSERT INTO payments (owner_id, pet_id, appointment_id, amount, method, status, description, transaction_id, paid_at)
       OUTPUT INSERTED.id, INSERTED.owner_id AS ownerId, INSERTED.pet_id AS petId, INSERTED.appointment_id AS appointmentId,
              INSERTED.amount, INSERTED.method, INSERTED.status, INSERTED.description, INSERTED.transaction_id AS transactionId,
              INSERTED.paid_at AS paidAt, INSERTED.created_at AS createdAt
       VALUES (@ownerId, @petId, @appointmentId, @amount, @method, @status, @description, @transactionId, @paidAt)`,
      {
        ownerId: ownerId || null,
        petId: petId || null,
        appointmentId: appointmentId || null,
        amount: parseInt(amount, 10),
        method: method || null,
        status: status || 'completed',
        description: description || null,
        transactionId: transactionId || null,
        paidAt: paidAt ? new Date(paidAt) : null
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
    const { ownerId, petId, appointmentId, amount, method, status, description, transactionId, paidAt } = req.body || {};
    const result = await query(
      `UPDATE payments
       SET owner_id = @ownerId, pet_id = @petId, appointment_id = @appointmentId,
           amount = @amount, method = @method, status = @status, description = @description,
           transaction_id = @transactionId, paid_at = @paidAt
       OUTPUT INSERTED.id, INSERTED.owner_id AS ownerId, INSERTED.pet_id AS petId, INSERTED.appointment_id AS appointmentId,
              INSERTED.amount, INSERTED.method, INSERTED.status, INSERTED.description, INSERTED.transaction_id AS transactionId,
              INSERTED.paid_at AS paidAt, INSERTED.created_at AS createdAt
       WHERE id = @id`,
      {
        id,
        ownerId: ownerId || null,
        petId: petId || null,
        appointmentId: appointmentId || null,
        amount: amount !== undefined ? parseInt(amount, 10) : null,
        method: method || null,
        status: status || null,
        description: description || null,
        transactionId: transactionId || null,
        paidAt: paidAt ? new Date(paidAt) : null
      }
    );
    if (result.recordset.length === 0) {
      return res.status(404).json({ message: 'Payment not found' });
    }
    return res.json(result.recordset[0]);
  } catch (err) {
    return next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const result = await query('DELETE FROM payments OUTPUT DELETED.id WHERE id = @id', { id });
    if (result.recordset.length === 0) {
      return res.status(404).json({ message: 'Payment not found' });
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
