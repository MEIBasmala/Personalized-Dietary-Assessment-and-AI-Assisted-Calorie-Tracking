const express = require('express');
const router = express.Router();
const adminController = require('./admin.controller');
const { protect, authorize } = require('../../middleware/auth');

router.get('/patients',                   protect, authorize('ADMIN'), adminController.getAllPatients);
router.put('/patients/:id/toggle',        protect, authorize('ADMIN'), adminController.togglePatientStatus);
router.delete('/patients/:id',            protect, authorize('ADMIN'), adminController.deletePatient);
router.get('/nutritionists',              protect, authorize('ADMIN'), adminController.getAllNutritionists);
router.post('/nutritionists',             protect, authorize('ADMIN'), adminController.createNutritionist);
router.put('/nutritionists/:id/toggle',   protect, authorize('ADMIN'), adminController.toggleNutritionistStatus);
router.delete('/nutritionists/:id',       protect, authorize('ADMIN'), adminController.deleteNutritionist);
router.get('/statistics',                 protect, authorize('ADMIN'), adminController.getStatistics);
router.get('/audit-logs',                 protect, authorize('ADMIN'), adminController.getAuditLogs);

module.exports = router;