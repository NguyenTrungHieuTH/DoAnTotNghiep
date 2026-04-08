const { query } = require('../config/db');

const list = async (req, res, next) => {
  try {
    const status = req.query.status || null;
    const result = await query(
      `SELECT a.id,
              a.pet_id AS petId,
              a.owner_id AS ownerId,
              a.doctor_id AS doctorId,
              COALESCE(p.name, a.pet_name) AS petName,
              COALESCE(o.name, a.owner_name) AS ownerName,
              u.name AS doctorName,
              CONVERT(VARCHAR(10), a.date, 23) AS date,
              CONVERT(VARCHAR(5), a.time, 108) AS time,
              a.reason,
              a.status
       FROM appointments a
       LEFT JOIN pets p ON a.pet_id = p.id
       LEFT JOIN owners o ON a.owner_id = o.id
       LEFT JOIN users u ON a.doctor_id = u.id
       WHERE @status IS NULL OR a.status = @status
       ORDER BY a.date DESC, a.time DESC`,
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
      `SELECT a.id,
              a.pet_id AS petId,
              a.owner_id AS ownerId,
              a.doctor_id AS doctorId,
              COALESCE(p.name, a.pet_name) AS petName,
              COALESCE(o.name, a.owner_name) AS ownerName,
              u.name AS doctorName,
              CONVERT(VARCHAR(10), a.date, 23) AS date,
              CONVERT(VARCHAR(5), a.time, 108) AS time,
              a.reason,
              a.status
       FROM appointments a
       LEFT JOIN pets p ON a.pet_id = p.id
       LEFT JOIN owners o ON a.owner_id = o.id
       LEFT JOIN users u ON a.doctor_id = u.id
       WHERE a.id = @id`,
      { id }
    );
    if (result.recordset.length === 0) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    return res.json(result.recordset[0]);
  } catch (err) {
    return next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const { petId, ownerId, doctorId, petName, ownerName, date, time, reason, status } = req.body || {};
    if (!date || !time) {
      return res.status(400).json({ message: 'Date and time are required' });
    }
    const result = await query(
      `INSERT INTO appointments (pet_id, owner_id, doctor_id, pet_name, owner_name, date, time, reason, status)
       OUTPUT INSERTED.id,
              INSERTED.pet_id AS petId,
              INSERTED.owner_id AS ownerId,
              INSERTED.doctor_id AS doctorId,
              INSERTED.pet_name AS petName,
              INSERTED.owner_name AS ownerName,
              CONVERT(VARCHAR(10), INSERTED.date, 23) AS date,
              CONVERT(VARCHAR(5), INSERTED.time, 108) AS time,
              INSERTED.reason,
              INSERTED.status
       VALUES (@petId, @ownerId, @doctorId, @petName, @ownerName, @date, @time, @reason, @status)`,
      {
        petId: petId || null,
        ownerId: ownerId || null,
        doctorId: doctorId || null,
        petName: petName || null,
        ownerName: ownerName || null,
        date,
        time,
        reason: reason || null,
        status: status || 'scheduled'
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
    const { petId, ownerId, doctorId, petName, ownerName, date, time, reason, status } = req.body || {};
    const result = await query(
      `UPDATE appointments
       SET pet_id = @petId, owner_id = @ownerId, doctor_id = @doctorId,
           pet_name = @petName, owner_name = @ownerName,
           date = @date, time = @time, reason = @reason, status = @status
       OUTPUT INSERTED.id,
              INSERTED.pet_id AS petId,
              INSERTED.owner_id AS ownerId,
              INSERTED.doctor_id AS doctorId,
              INSERTED.pet_name AS petName,
              INSERTED.owner_name AS ownerName,
              CONVERT(VARCHAR(10), INSERTED.date, 23) AS date,
              CONVERT(VARCHAR(5), INSERTED.time, 108) AS time,
              INSERTED.reason,
              INSERTED.status
       WHERE id = @id`,
      {
        id,
        petId: petId || null,
        ownerId: ownerId || null,
        doctorId: doctorId || null,
        petName: petName || null,
        ownerName: ownerName || null,
        date: date || null,
        time: time || null,
        reason: reason || null,
        status: status || null
      }
    );
    if (result.recordset.length === 0) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    return res.json(result.recordset[0]);
  } catch (err) {
    return next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const result = await query('DELETE FROM appointments OUTPUT DELETED.id WHERE id = @id', { id });
    if (result.recordset.length === 0) {
      return res.status(404).json({ message: 'Appointment not found' });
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
