const prisma = require('../../config/db');

const getFoodLogs = async (patientId) => {
  return await prisma.foodLog.findMany({
    where: { patientId },
    include: { aiEstimation: true },
    orderBy: { estimatedAt: 'desc' },
  });
};

const getFoodLogById = async (id) => {
  return await prisma.foodLog.findUnique({
    where: { id },
    include: { aiEstimation: true },
  });
};

const createFoodLog = async (data) => {
  return await prisma.foodLog.create({ data });
};

const createAIEstimation = async (data) => {
  return await prisma.aIEstimation.create({ data });
};

const deleteFoodLog = async (id) => {
  return await prisma.foodLog.delete({ where: { id } });
};

const getPatientByUserId = async (userId) => {
  return await prisma.patient.findUnique({ where: { userId } });
};

module.exports = {
  getFoodLogs,
  getFoodLogById,
  createFoodLog,
  createAIEstimation,
  deleteFoodLog,
  getPatientByUserId,
};