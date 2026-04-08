const { query } = require('../config/db');

const list = async (req, res, next) => {
  try {
    const status = req.query.status || null;
    const result = await query(
      `SELECT c.id,
              c.owner_id AS ownerId,
              c.pet_id AS petId,
              c.appointment_id AS appointmentId,
              c.pet_name AS petName,
              c.owner_name AS ownerName,
              c.doctor_name AS doctorName,
              CONVERT(VARCHAR(10), c.date, 23) AS date,
              CONVERT(VARCHAR(5), c.time, 108) AS time,
              c.purpose,
              c.status,
              c.order_num AS orderNum,
              c.details_json AS detailsJson,
              c.created_at AS createdAt
       FROM check_ins c
       WHERE @status IS NULL OR c.status = @status
       ORDER BY c.created_at DESC`,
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
      `SELECT c.id,
              c.owner_id AS ownerId,
              c.pet_id AS petId,
              c.appointment_id AS appointmentId,
              c.pet_name AS petName,
              c.owner_name AS ownerName,
              c.doctor_name AS doctorName,
              CONVERT(VARCHAR(10), c.date, 23) AS date,
              CONVERT(VARCHAR(5), c.time, 108) AS time,
              c.purpose,
              c.status,
              c.order_num AS orderNum,
              c.details_json AS detailsJson,
              c.created_at AS createdAt
       FROM check_ins c
       WHERE c.id = @id`,
      { id }
    );
    if (result.recordset.length === 0) {
      return res.status(404).json({ message: 'Check-in not found' });
    }
    return res.json(result.recordset[0]);
  } catch (err) {
    return next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const {
      ownerId,
      petId,
      appointmentId,
      petName,
      ownerName,
      doctorName,
      date,
      time,
      purpose,
      status,
      details
    } = req.body || {};

    if (!petName || !ownerName) {
      return res.status(400).json({ message: 'petName and ownerName are required' });
    }

    // Generate order number: daily sequential 3-digit string (NNN)
    const checkInDate = date || new Date().toISOString().split('T')[0];

    // Count check-ins for today to get next sequence number
    const countResult = await query(
      `SELECT COUNT(*) AS count FROM check_ins WHERE CONVERT(VARCHAR(10), date, 23) = @date`,
      { date: checkInDate }
    );
    const nextSeq = (countResult.recordset[0].count || 0) + 1;
    const seqStr = nextSeq.toString().padStart(3, '0');
    const orderNum = seqStr; // e.g., "001"

    const detailsJson = details ? JSON.stringify(details) : null;

    const result = await query(
      `INSERT INTO check_ins (owner_id, pet_id, appointment_id, pet_name, owner_name, doctor_name, date, time, purpose, status, order_num, details_json)
       OUTPUT INSERTED.id,
              INSERTED.owner_id AS ownerId,
              INSERTED.pet_id AS petId,
              INSERTED.appointment_id AS appointmentId,
              INSERTED.pet_name AS petName,
              INSERTED.owner_name AS ownerName,
              INSERTED.doctor_name AS doctorName,
              CONVERT(VARCHAR(10), INSERTED.date, 23) AS date,
              CONVERT(VARCHAR(5), INSERTED.time, 108) AS time,
              INSERTED.purpose,
              INSERTED.status,
              INSERTED.order_num AS orderNum,
              INSERTED.details_json AS detailsJson,
              INSERTED.created_at AS createdAt
       VALUES (@ownerId, @petId, @appointmentId, @petName, @ownerName, @doctorName, @date, @time, @purpose, @status, @orderNum, @detailsJson)`,
      {
        ownerId: ownerId || null,
        petId: petId || null,
        appointmentId: appointmentId || null,
        petName,
        ownerName,
        doctorName: doctorName || null,
        date: checkInDate,
        time: time || null,
        purpose: purpose || null,
        status: status || 'checked-in',
        orderNum,
        detailsJson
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
    const {
      ownerId,
      petId,
      appointmentId,
      petName,
      ownerName,
      doctorName,
      date,
      time,
      purpose,
      status,
      details
    } = req.body || {};

    const detailsJson = details ? JSON.stringify(details) : null;

    const result = await query(
      `UPDATE check_ins
       SET owner_id = COALESCE(@ownerId, owner_id),
           pet_id = COALESCE(@petId, pet_id),
           appointment_id = COALESCE(@appointmentId, appointment_id),
           pet_name = COALESCE(@petName, pet_name),
           owner_name = COALESCE(@ownerName, owner_name),
           doctor_name = COALESCE(@doctorName, doctor_name),
           date = COALESCE(@date, date),
           time = COALESCE(@time, time),
           purpose = COALESCE(@purpose, purpose),
           status = COALESCE(@status, status),
           details_json = COALESCE(@detailsJson, details_json)
       OUTPUT INSERTED.id,
              INSERTED.owner_id AS ownerId,
              INSERTED.pet_id AS petId,
              INSERTED.appointment_id AS appointmentId,
              INSERTED.pet_name AS petName,
              INSERTED.owner_name AS ownerName,
              INSERTED.doctor_name AS doctorName,
              CONVERT(VARCHAR(10), INSERTED.date, 23) AS date,
              CONVERT(VARCHAR(5), INSERTED.time, 108) AS time,
              INSERTED.purpose,
              INSERTED.status,
              INSERTED.order_num AS orderNum,
              INSERTED.details_json AS detailsJson,
              INSERTED.created_at AS createdAt
       WHERE id = @id`,
      {
        id,
        ownerId: ownerId || null,
        petId: petId || null,
        appointmentId: appointmentId || null,
        petName: petName || null,
        ownerName: ownerName || null,
        doctorName: doctorName || null,
        date: date || null,
        time: time || null,
        purpose: purpose || null,
        status: status || null,
        detailsJson
      }
    );

    if (result.recordset.length === 0) {
      return res.status(404).json({ message: 'Check-in not found' });
    }

    return res.json(result.recordset[0]);
  } catch (err) {
    return next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const result = await query('DELETE FROM check_ins OUTPUT DELETED.id WHERE id = @id', { id });
    if (result.recordset.length === 0) {
      return res.status(404).json({ message: 'Check-in not found' });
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
