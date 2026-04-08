const { sql, getPool, query } = require('../config/db');

const list = async (req, res, next) => {
  try {
    const type = req.query.type || null;
    const result = await query(
      `SELECT id, type, medicine_id AS medicineId, medicine_name AS medicineName, quantity, cost_per_unit AS costPerUnit,
              total_cost AS totalCost, expiry_date AS expiryDate, supplier, reason, created_at AS createdAt
       FROM stock_transactions
       WHERE @type IS NULL OR type = @type
       ORDER BY created_at DESC`,
      { type }
    );
    return res.json(result.recordset);
  } catch (err) {
    return next(err);
  }
};

const create = async (req, res, next) => {
  const {
    type,
    medicineId,
    medicineName,
    unit,
    quantity,
    costPerUnit,
    expiryDate,
    supplier,
    reason
  } = req.body || {};

  if (!type || !['import', 'export'].includes(type)) {
    return res.status(400).json({ message: 'Type must be import or export' });
  }
  if (!medicineId && !medicineName) {
    return res.status(400).json({ message: 'medicineId or medicineName is required' });
  }
  if (!medicineId && type === 'export') {
    return res.status(400).json({ message: 'medicineId is required for export' });
  }

  const qty = parseInt(quantity, 10);
  const cost = parseInt(costPerUnit, 10);
  if (!qty || !cost) {
    return res.status(400).json({ message: 'quantity and costPerUnit are required' });
  }

  try {
    const pool = await getPool();
    const transaction = new sql.Transaction(pool);
    await transaction.begin();
    const request = new sql.Request(transaction);

    let medId = medicineId || null;
    let medName = medicineName || null;

    if (medId) {
      const medResult = await request
        .input('medId', medId)
        .query('SELECT id, name, quantity FROM medicines WHERE id = @medId');
      if (medResult.recordset.length === 0) {
        await transaction.rollback();
        return res.status(404).json({ message: 'Medicine not found' });
      }
      medName = medResult.recordset[0].name;
      const currentQty = medResult.recordset[0].quantity || 0;
      const newQty = type === 'import' ? currentQty + qty : currentQty - qty;
      if (newQty < 0) {
        await transaction.rollback();
        return res.status(400).json({ message: 'Not enough stock' });
      }
      await request
        .input('newQty', newQty)
        .query('UPDATE medicines SET quantity = @newQty WHERE id = @medId');
    } else {
      const insertMed = await request
        .input('name', medName)
        .input('unit', unit || 'unit')
        .input('quantity', type === 'import' ? qty : 0)
        .input('cost', cost)
        .query(
          `INSERT INTO medicines (name, unit, quantity, cost_per_unit)
           OUTPUT INSERTED.id
           VALUES (@name, @unit, @quantity, @cost)`
        );
      medId = insertMed.recordset[0].id;
    }

    const totalCost = qty * cost;
    const insertTrans = await request
      .input('type', type)
      .input('medicineId', medId)
      .input('medicineName', medName)
      .input('quantity', qty)
      .input('costPerUnit', cost)
      .input('totalCost', totalCost)
      .input('expiryDate', expiryDate || null)
      .input('supplier', supplier || null)
      .input('reason', reason || null)
      .query(
        `INSERT INTO stock_transactions
         (type, medicine_id, medicine_name, quantity, cost_per_unit, total_cost, expiry_date, supplier, reason)
         OUTPUT INSERTED.id, INSERTED.type, INSERTED.medicine_id AS medicineId, INSERTED.medicine_name AS medicineName,
                INSERTED.quantity, INSERTED.cost_per_unit AS costPerUnit, INSERTED.total_cost AS totalCost,
                INSERTED.expiry_date AS expiryDate, INSERTED.supplier, INSERTED.reason, INSERTED.created_at AS createdAt
         VALUES (@type, @medicineId, @medicineName, @quantity, @costPerUnit, @totalCost, @expiryDate, @supplier, @reason)`
      );

    await transaction.commit();
    return res.status(201).json(insertTrans.recordset[0]);
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  list,
  create
};
