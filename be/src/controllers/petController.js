const { query } = require('../config/db');

const list = async (req, res, next) => {
  try {
    const ownerId = req.query.ownerId ? parseInt(req.query.ownerId, 10) : null;
    const search = req.query.search ? `%${req.query.search}%` : null;
    const result = await query(
      `SELECT p.id, p.owner_id AS ownerId, p.name, p.species, p.breed, p.age, p.gender, p.weight,
              p.color, p.microchip, p.allergies, p.medical_history AS medicalHistory, p.status,
              COALESCE(o.name, p.owner_name) AS ownerName
       FROM pets p
       LEFT JOIN owners o ON p.owner_id = o.id
       WHERE (@ownerId IS NULL OR p.owner_id = @ownerId)
         AND (@search IS NULL OR p.name LIKE @search OR o.name LIKE @search OR p.owner_name LIKE @search)
       ORDER BY p.id DESC`,
      { ownerId, search }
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
      `SELECT p.id, p.owner_id AS ownerId, p.name, p.species, p.breed, p.age, p.gender, p.weight,
              p.color, p.microchip, p.allergies, p.medical_history AS medicalHistory, p.status,
              COALESCE(o.name, p.owner_name) AS ownerName
       FROM pets p
       LEFT JOIN owners o ON p.owner_id = o.id
       WHERE p.id = @id`,
      { id }
    );
    if (result.recordset.length === 0) {
      return res.status(404).json({ message: 'Pet not found' });
    }
    return res.json(result.recordset[0]);
  } catch (err) {
    return next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const { ownerId, ownerName, name, species, breed, age, gender, weight, color, microchip, allergies, medicalHistory, status } = req.body || {};
    if (!name || !species) {
      return res.status(400).json({ message: 'Name and species are required' });
    }
    const result = await query(
      `INSERT INTO pets (owner_id, owner_name, name, species, breed, age, gender, weight, color, microchip, allergies, medical_history, status)
       OUTPUT INSERTED.id, INSERTED.owner_id AS ownerId, INSERTED.owner_name AS ownerName, INSERTED.name, INSERTED.species, INSERTED.breed,
              INSERTED.age, INSERTED.gender, INSERTED.weight, INSERTED.color, INSERTED.microchip, INSERTED.allergies, INSERTED.medical_history AS medicalHistory, INSERTED.status
       VALUES (@ownerId, @ownerName, @name, @species, @breed, @age, @gender, @weight, @color, @microchip, @allergies, @medicalHistory, @status)`,
      {
        ownerId: ownerId || null,
        ownerName: ownerName || null,
        name,
        species,
        breed: breed || null,
        age: age ? parseInt(age, 10) : null,
        gender: gender || null,
        weight: weight ? parseFloat(weight) : null,
        color: color || null,
        microchip: microchip || null,
        allergies: allergies || null,
        medicalHistory: medicalHistory || null,
        status: status || null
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
    const { ownerId, ownerName, name, species, breed, age, gender, weight, color, microchip, allergies, medicalHistory, status } = req.body || {};
    const result = await query(
      `UPDATE pets
       SET owner_id = @ownerId, owner_name = @ownerName, name = @name, species = @species, breed = @breed,
         age = @age, gender = @gender, weight = @weight,
         color = @color, microchip = @microchip, allergies = @allergies, medical_history = @medicalHistory,
         status = @status
       OUTPUT INSERTED.id, INSERTED.owner_id AS ownerId, INSERTED.owner_name AS ownerName, INSERTED.name, INSERTED.species, INSERTED.breed,
          INSERTED.age, INSERTED.gender, INSERTED.weight, INSERTED.color, INSERTED.microchip, INSERTED.allergies, INSERTED.medical_history AS medicalHistory, INSERTED.status
       WHERE id = @id`,
      {
        id,
        ownerId: ownerId || null,
      ownerName: ownerName || null,
        name: name || null,
        species: species || null,
        breed: breed || null,
        age: age ? parseInt(age, 10) : null,
        gender: gender || null,
        weight: weight ? parseFloat(weight) : null,
        color: color || null,
        microchip: microchip || null,
        allergies: allergies || null,
        medicalHistory: medicalHistory || null,
        status: status || null
      }
    );
    if (result.recordset.length === 0) {
      return res.status(404).json({ message: 'Pet not found' });
    }
    return res.json(result.recordset[0]);
  } catch (err) {
    return next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const result = await query('DELETE FROM pets OUTPUT DELETED.id WHERE id = @id', { id });
    if (result.recordset.length === 0) {
      return res.status(404).json({ message: 'Pet not found' });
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
