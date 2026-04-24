const adminService = require('./admin.service');

const getAllPatients = async (req, res) => {
  try {
    const patients = await adminService.getAllPatients();
    res.status(200).json({ success: true, patients });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const getAllNutritionists = async (req, res) => {
  try {
    const nutritionists = await adminService.getAllNutritionists();
    res.status(200).json({ success: true, nutritionists });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const togglePatientStatus = async (req, res) => {
  try {
    const result = await adminService.togglePatientStatus(req.user.id, parseInt(req.params.id));
    res.status(200).json({ success: true, message: 'Patient status updated', result });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const deletePatient = async (req, res) => {
  try {
    await adminService.deletePatient(req.user.id, parseInt(req.params.id));
    res.status(200).json({ success: true, message: 'Patient deleted successfully' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const createNutritionist = async (req, res) => {
  try {
    const nutritionist = await adminService.createNutritionist(req.user.id, req.body);
    res.status(201).json({ success: true, message: 'Nutritionist created successfully', nutritionist });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const toggleNutritionistStatus = async (req, res) => {
  try {
    const result = await adminService.toggleNutritionistStatus(req.user.id, parseInt(req.params.id));
    res.status(200).json({ success: true, message: 'Nutritionist status updated', result });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const deleteNutritionist = async (req, res) => {
  try {
    await adminService.deleteNutritionist(req.user.id, parseInt(req.params.id));
    res.status(200).json({ success: true, message: 'Nutritionist deleted successfully' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const getStatistics = async (req, res) => {
  try {
    const stats = await adminService.getStatistics();
    res.status(200).json({ success: true, stats });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const getAuditLogs = async (req, res) => {
  try {
    const logs = await adminService.getAuditLogs();
    res.status(200).json({ success: true, logs });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllPatients, getAllNutritionists, togglePatientStatus, deletePatient,
  createNutritionist, toggleNutritionistStatus, deleteNutritionist,
  getStatistics, getAuditLogs,
};