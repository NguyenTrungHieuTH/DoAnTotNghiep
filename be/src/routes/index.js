const express = require('express');

const ownerRoutes = require('./ownerRoutes');
const petRoutes = require('./petRoutes');
const appointmentRoutes = require('./appointmentRoutes');
const serviceRoutes = require('./serviceRoutes');
const medicalRecordRoutes = require('./medicalRecordRoutes');
const medicineRoutes = require('./medicineRoutes');
const stockTransactionRoutes = require('./stockTransactionRoutes');
const paymentRoutes = require('./paymentRoutes');
const userRoutes = require('./userRoutes');
const checkInRoutes = require('./checkInRoutes');

const router = express.Router();

router.use('/owners', ownerRoutes);
router.use('/pets', petRoutes);
router.use('/appointments', appointmentRoutes);
router.use('/services', serviceRoutes);
router.use('/medical-records', medicalRecordRoutes);
router.use('/medicines', medicineRoutes);
router.use('/stock-transactions', stockTransactionRoutes);
router.use('/payments', paymentRoutes);
router.use('/users', userRoutes);
router.use('/check-ins', checkInRoutes);

module.exports = router;
