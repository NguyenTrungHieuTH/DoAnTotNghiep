const { query } = require('../config/db');

const parseVitals = (value) => {
  if (!value) return null;
  try {
    return JSON.parse(value);
  } catch (err) {
    return null;
  }
};

const parseDispensed = (value) => {
  if (!value) return null;
  try {
    return JSON.parse(value);
  } catch (err) {
    return null;
  }
};

const attachPrescriptions = async (records) => {
  if (records.length === 0) return records;
  const ids = records.map((r) => r.id);
  const params = {};
  const placeholders = ids.map((id, idx) => {
    const key = `id${idx}`;
    params[key] = id;
    return `@${key}`;
  });

  const prescriptionResult = await query(
    `SELECT id, medical_record_id AS recordId, medicine_id AS medicineId, name, dosage, quantity
     FROM prescriptions
     WHERE medical_record_id IN (${placeholders.join(', ')})`,
    params
  );

  const map = new Map();
  prescriptionResult.recordset.forEach((p) => {
    if (!map.has(p.recordId)) {
      map.set(p.recordId, []);
    }
    map.get(p.recordId).push({
      id: p.id,
      medicineId: p.medicineId,
      name: p.name,
      dosage: p.dosage,
      quantity: p.quantity
    });
  });

  return records.map((r) => ({
    ...r,
    prescriptions: map.get(r.id) || []
  }));
};

const parseVaccination = (json) => {
  if (!json) return null;
  try {
    return JSON.parse(json);
  } catch (e) {
    console.error('Failed to parse vaccination data', e);
    return null;
  }
};

const parseGrooming = (json) => {
  if (!json) return null;
  try {
    return JSON.parse(json);
  } catch (e) {
    console.error('Failed to parse grooming data', e);
    return null;
  }
};

const mapRecord = (row) => {
  return {
    id: row.id,
    createdAt: row.createdAt,
    diagnosis: row.diagnosis,
    treatmentPlan: row.treatmentPlan,
    symptoms: row.symptoms,
    vitals: parseVitals(row.vitalsJson),
    dispensedMedicines: parseDispensed(row.dispensedMedicinesJson),
    totalMedicinesCost: row.totalMedicinesCost,
    pharmacistFulfilled: row.pharmacistFulfilled,
    pharmacistFulfilledAt: row.pharmacistFulfilledAt,
    doctor: row.doctorName || null,
    service: row.serviceMode ? { 
      id: row.serviceId,
      label: row.servicePurpose || row.serviceName || null,
      rawPurpose: row.servicePurpose,
      mode: row.serviceMode
    } : (row.serviceId ? { id: row.serviceId, label: row.serviceName } : null),
    patient: {
      petId: row.petId,
      petName: row.patientPetName || row.petName || null,
      ownerId: row.ownerId,
      owner: row.patientOwnerName || row.ownerName || null,
      number: row.patientPhone || row.ownerPhone || ''
    },
    followUp: row.hasFollowUp ? {
      date: row.followUpDate,
      time: row.followUpTime,
      note: row.followUpNote
    } : null,
    vaccination: parseVaccination(row.vaccinationDataJson),
    grooming: parseGrooming(row.groomingDataJson),
    appointmentId: row.appointmentId || null
  };
};

const list = async (req, res, next) => {
  try {
    const petId = req.query.petId ? parseInt(req.query.petId, 10) : null;
    const ownerId = req.query.ownerId ? parseInt(req.query.ownerId, 10) : null;
    const result = await query(
      `SELECT mr.id,
              mr.pet_id AS petId,
              mr.owner_id AS ownerId,
              mr.doctor_id AS doctorId,
              mr.service_id AS serviceId,
              mr.created_at AS createdAt,
              mr.symptoms,
              mr.diagnosis,
              mr.treatment_plan AS treatmentPlan,
              mr.vitals_json AS vitalsJson,
              mr.dispensed_medicines_json AS dispensedMedicinesJson,
              mr.total_medicines_cost AS totalMedicinesCost,
              mr.pharmacist_fulfilled AS pharmacistFulfilled,
              mr.pharmacist_fulfilled_at AS pharmacistFulfilledAt,
              mr.patient_owner_name AS patientOwnerName,
              mr.patient_pet_name AS patientPetName,
              mr.patient_phone AS patientPhone,
              mr.service_purpose AS servicePurpose,
              mr.service_mode AS serviceMode,
              mr.has_follow_up AS hasFollowUp,
              mr.follow_up_date AS followUpDate,
              mr.follow_up_time AS followUpTime,
              mr.follow_up_note AS followUpNote,
              mr.vaccination_data_json AS vaccinationDataJson,
              mr.grooming_data_json AS groomingDataJson,
              p.name AS petName,
              o.name AS ownerName,
              o.phone AS ownerPhone,
              u.name AS doctorName,
              s.name AS serviceName
       FROM medical_records mr
       LEFT JOIN pets p ON mr.pet_id = p.id
       LEFT JOIN owners o ON mr.owner_id = o.id
       LEFT JOIN users u ON mr.doctor_id = u.id
       LEFT JOIN services s ON mr.service_id = s.id
       WHERE (@petId IS NULL OR mr.pet_id = @petId)
         AND (@ownerId IS NULL OR mr.owner_id = @ownerId)
       ORDER BY mr.created_at DESC`,
      { petId, ownerId }
    );

    const records = result.recordset.map(mapRecord);
    const withPrescriptions = await attachPrescriptions(records);
    return res.json(withPrescriptions);
  } catch (err) {
    return next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const result = await query(
      `SELECT mr.id,
              mr.pet_id AS petId,
              mr.owner_id AS ownerId,
              mr.doctor_id AS doctorId,
              mr.service_id AS serviceId,
              mr.created_at AS createdAt,
              mr.symptoms,
              mr.diagnosis,
              mr.treatment_plan AS treatmentPlan,
              mr.vitals_json AS vitalsJson,
              mr.dispensed_medicines_json AS dispensedMedicinesJson,
              mr.total_medicines_cost AS totalMedicinesCost,
              mr.pharmacist_fulfilled AS pharmacistFulfilled,
              mr.pharmacist_fulfilled_at AS pharmacistFulfilledAt,
              mr.patient_owner_name AS patientOwnerName,
              mr.patient_pet_name AS patientPetName,
              mr.patient_phone AS patientPhone,
              mr.service_purpose AS servicePurpose,
              mr.service_mode AS serviceMode,
              mr.has_follow_up AS hasFollowUp,
              mr.follow_up_date AS followUpDate,
              mr.follow_up_time AS followUpTime,
              mr.follow_up_note AS followUpNote,
              mr.vaccination_data_json AS vaccinationDataJson,
              mr.grooming_data_json AS groomingDataJson,
              p.name AS petName,
              o.name AS ownerName,
              o.phone AS ownerPhone,
              u.name AS doctorName,
              s.name AS serviceName
       FROM medical_records mr
       LEFT JOIN pets p ON mr.pet_id = p.id
       LEFT JOIN owners o ON mr.owner_id = o.id
       LEFT JOIN users u ON mr.doctor_id = u.id
       LEFT JOIN services s ON mr.service_id = s.id
       WHERE mr.id = @id`,
      { id }
    );
    if (result.recordset.length === 0) {
      return res.status(404).json({ message: 'Medical record not found' });
    }
    const records = result.recordset.map(mapRecord);
    const withPrescriptions = await attachPrescriptions(records);
    return res.json(withPrescriptions[0]);
  } catch (err) {
    return next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const {
      petId,
      ownerId,
      doctorId,
      serviceId,
      symptoms,
      diagnosis,
      treatmentPlan,
      vitals,
      dispensedMedicines,
      totalMedicinesCost,
      prescriptions,
      pharmacistFulfilled,
      patient,
      service,
      followUp,
      vaccination,
      grooming,
      appointmentId
    } = req.body || {};

    const result = await query(
      `INSERT INTO medical_records
       (pet_id, owner_id, doctor_id, service_id, symptoms, diagnosis, treatment_plan, vitals_json, 
        dispensed_medicines_json, total_medicines_cost, pharmacist_fulfilled, pharmacist_fulfilled_at,
        patient_owner_name, patient_pet_name, patient_phone, service_purpose, service_mode,
        has_follow_up, follow_up_date, follow_up_time, follow_up_note,
        vaccination_data_json, grooming_data_json)
       OUTPUT INSERTED.id
       VALUES (@petId, @ownerId, @doctorId, @serviceId, @symptoms, @diagnosis, @treatmentPlan, @vitalsJson, 
        @dispensedMedicinesJson, @totalMedicinesCost, @pharmacistFulfilled, @pharmacistFulfilledAt,
        @patientOwnerName, @patientPetName, @patientPhone, @servicePurpose, @serviceMode,
        @hasFollowUp, @followUpDate, @followUpTime, @followUpNote,
        @vaccinationDataJson, @groomingDataJson)`,
      {
        petId: petId || null,
        ownerId: ownerId || null,
        doctorId: doctorId || null,
        serviceId: serviceId || null,
        symptoms: symptoms || null,
        diagnosis: diagnosis || null,
        treatmentPlan: treatmentPlan || null,
        vitalsJson: vitals ? JSON.stringify(vitals) : null,
        dispensedMedicinesJson: dispensedMedicines ? JSON.stringify(dispensedMedicines) : null,
        totalMedicinesCost: totalMedicinesCost !== undefined ? totalMedicinesCost : null,
        pharmacistFulfilled: pharmacistFulfilled ? 1 : 0,
        pharmacistFulfilledAt: pharmacistFulfilled ? new Date() : null,
        patientOwnerName: patient?.owner || null,
        patientPetName: patient?.petName || null,
        patientPhone: patient?.number || null,
        servicePurpose: service?.rawPurpose || null,
        serviceMode: service?.mode || null,
        hasFollowUp: followUp ? 1 : 0,
        followUpDate: followUp?.date || null,
        followUpTime: followUp?.time || null,
        followUpNote: followUp?.note || null,
        vaccinationDataJson: vaccination ? JSON.stringify(vaccination) : null,
        groomingDataJson: grooming ? JSON.stringify(grooming) : null
      }
    );

    const recordId = result.recordset[0].id;
    if (Array.isArray(prescriptions) && prescriptions.length > 0) {
      for (const p of prescriptions) {
        await query(
          `INSERT INTO prescriptions (medical_record_id, medicine_id, name, dosage, quantity)
           VALUES (@recordId, @medicineId, @name, @dosage, @quantity)`,
          {
            recordId,
            medicineId: p.medicineId || null,
            name: p.name,
            dosage: p.dosage || null,
            quantity: parseInt(p.quantity, 10)
          }
        );
      }
    }

    const created = await getById({ params: { id: recordId } }, res, next);
    return created;
  } catch (err) {
    return next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const {
      petId,
      ownerId,
      doctorId,
      serviceId,
      symptoms,
      diagnosis,
      treatmentPlan,
      vitals,
      dispensedMedicines,
      totalMedicinesCost,
      prescriptions,
      pharmacistFulfilled,
      patient,
      service,
      followUp,
      vaccination,
      grooming,
      appointmentId
    } = req.body || {};

    const updateResult = await query(
      `UPDATE medical_records
       SET pet_id = @petId,
           owner_id = @ownerId,
           doctor_id = @doctorId,
           service_id = @serviceId,
           symptoms = @symptoms,
           diagnosis = @diagnosis,
           treatment_plan = @treatmentPlan,
           vitals_json = @vitalsJson,
           dispensed_medicines_json = @dispensedMedicinesJson,
           total_medicines_cost = @totalMedicinesCost,
           pharmacist_fulfilled = @pharmacistFulfilled,
           pharmacist_fulfilled_at = @pharmacistFulfilledAt,
           patient_owner_name = @patientOwnerName,
           patient_pet_name = @patientPetName,
           patient_phone = @patientPhone,
           service_purpose = @servicePurpose,
           service_mode = @serviceMode,
           has_follow_up = @hasFollowUp,
           follow_up_date = @followUpDate,
           follow_up_time = @followUpTime,
           follow_up_note = @followUpNote,
           vaccination_data_json = @vaccinationDataJson,
           grooming_data_json = @groomingDataJson
       OUTPUT INSERTED.id
       WHERE id = @id`,
      {
        id,
        petId: petId || null,
        ownerId: ownerId || null,
        doctorId: doctorId || null,
        serviceId: serviceId || null,
        symptoms: symptoms || null,
        diagnosis: diagnosis || null,
        treatmentPlan: treatmentPlan || null,
        vitalsJson: vitals ? JSON.stringify(vitals) : null,
        dispensedMedicinesJson: dispensedMedicines ? JSON.stringify(dispensedMedicines) : null,
        totalMedicinesCost: totalMedicinesCost !== undefined ? totalMedicinesCost : null,
        pharmacistFulfilled: pharmacistFulfilled ? 1 : 0,
        pharmacistFulfilledAt: pharmacistFulfilled ? new Date() : null,
        patientOwnerName: patient?.owner || null,
        patientPetName: patient?.petName || null,
        patientPhone: patient?.number || null,
        servicePurpose: service?.rawPurpose || null,
        serviceMode: service?.mode || null,
        hasFollowUp: followUp ? 1 : 0,
        followUpDate: followUp?.date || null,
        followUpTime: followUp?.time || null,
        followUpNote: followUp?.note || null,
        vaccinationDataJson: vaccination ? JSON.stringify(vaccination) : null,
        groomingDataJson: grooming ? JSON.stringify(grooming) : null
      }
    );

    if (updateResult.recordset.length === 0) {
      return res.status(404).json({ message: 'Medical record not found' });
    }

    if (Array.isArray(prescriptions)) {
      await query('DELETE FROM prescriptions WHERE medical_record_id = @id', { id });
      for (const p of prescriptions) {
        await query(
          `INSERT INTO prescriptions (medical_record_id, medicine_id, name, dosage, quantity)
           VALUES (@recordId, @medicineId, @name, @dosage, @quantity)`,
          {
            recordId: id,
            medicineId: p.medicineId || null,
            name: p.name,
            dosage: p.dosage || null,
            quantity: parseInt(p.quantity, 10)
          }
        );
      }
    }

    const updated = await getById({ params: { id } }, res, next);
    return updated;
  } catch (err) {
    return next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const result = await query('DELETE FROM medical_records OUTPUT DELETED.id WHERE id = @id', { id });
    if (result.recordset.length === 0) {
      return res.status(404).json({ message: 'Medical record not found' });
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
