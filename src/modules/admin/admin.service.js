const adminRepo = require('./admin.repository');
const bcrypt = require('bcryptjs');

const getAllPatients = async () => await adminRepo.getAllPatients();
const getAllNutritionists = async () => await adminRepo.getAllNutritionists();
const getStatistics = async () => await adminRepo.getStatistics();
const getAuditLogs = async () => await adminRepo.getAuditLogs();

const togglePatientStatus = async (userId, patientId) => {
  const admin = await adminRepo.getAdminByUserId(userId);
  if (!admin) throw new Error('Admin profile not found');

  const patient = await adminRepo.getPatientById(patientId);
  if (!patient) throw new Error('Patient not found');

  const newStatus = !patient.user.isActive;
  const result = await adminRepo.toggleUserStatus(patient.user.id, newStatus);
  await adminRepo.createAuditLog(admin.id, newStatus ? 'ACTIVATE_PATIENT' : 'DEACTIVATE_PATIENT', 'Patient', patientId);
  return result;
};

const deletePatient = async (userId, patientId) => {
  const admin = await adminRepo.getAdminByUserId(userId);
  if (!admin) throw new Error('Admin profile not found');

  const patient = await adminRepo.getPatientById(patientId);
  if (!patient) throw new Error('Patient not found');

  await adminRepo.deleteUser(patient.user.id);
  await adminRepo.createAuditLog(admin.id, 'DELETE_PATIENT', 'Patient', patientId);
};

const createNutritionist = async (userId, data) => {
  const admin = await adminRepo.getAdminByUserId(userId);
  if (!admin) throw new Error('Admin profile not found');

  const hashed = await bcrypt.hash(data.password || '123456', 10);
  const nutritionist = await adminRepo.createNutritionist({ ...data, password: hashed });
  await adminRepo.createAuditLog(admin.id, 'CREATE_NUTRITIONIST', 'Nutritionist', nutritionist.id);
  return nutritionist;
};

const toggleNutritionistStatus = async (userId, nutritionistId) => {
  const admin = await adminRepo.getAdminByUserId(userId);
  if (!admin) throw new Error('Admin profile not found');

  const nutritionist = await adminRepo.getNutritionistById(nutritionistId);
  if (!nutritionist) throw new Error('Nutritionist not found');

  const newStatus = !nutritionist.user.isActive;
  const result = await adminRepo.toggleUserStatus(nutritionist.user.id, newStatus);
  await adminRepo.createAuditLog(admin.id, newStatus ? 'ACTIVATE_NUTRITIONIST' : 'DEACTIVATE_NUTRITIONIST', 'Nutritionist', nutritionistId);
  return result;
};

const deleteNutritionist = async (userId, nutritionistId) => {
  const admin = await adminRepo.getAdminByUserId(userId);
  if (!admin) throw new Error('Admin profile not found');

  const nutritionist = await adminRepo.getNutritionistById(nutritionistId);
  if (!nutritionist) throw new Error('Nutritionist not found');

  await adminRepo.deleteUser(nutritionist.user.id);
  await adminRepo.createAuditLog(admin.id, 'DELETE_NUTRITIONIST', 'Nutritionist', nutritionistId);
};

module.exports = {
  getAllPatients, getAllNutritionists, getStatistics, getAuditLogs,
  togglePatientStatus, deletePatient, createNutritionist,
  toggleNutritionistStatus, deleteNutritionist,
};