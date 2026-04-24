const prisma = require('../../config/db');

const getAllPatientPlans = async (patientId) => {
  return await prisma.nutritionPlan.findMany({
    where: { patientId },
    include: { meals: { include: { foodItems: true } } },
    orderBy: { createdAt: 'desc' },
  });
};

const getPlanById = async (id) => {
  return await prisma.nutritionPlan.findUnique({
    where: { id },
    include: { meals: { include: { foodItems: true } } },
  });
};

const getNutritionistPlans = async (nutritionistId) => {
  return await prisma.nutritionPlan.findMany({
    where: { nutritionistId },
    include: {
      patient: { include: { user: { select: { id: true, fullName: true } } } },
      meals: { include: { foodItems: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
};

const createPlan = async (data) => {
  return await prisma.nutritionPlan.create({ data });
};

const updatePlan = async (id, data) => {
  return await prisma.nutritionPlan.update({ where: { id }, data });
};

const deletePlan = async (id) => {
  return await prisma.nutritionPlan.delete({ where: { id } });
};

const createMeal = async (data) => {
  return await prisma.meal.create({
    data,
    include: { foodItems: true },
  });
};

const updateMeal = async (id, data) => {
  return await prisma.meal.update({ where: { id }, data });
};

const deleteMeal = async (id) => {
  return await prisma.meal.delete({ where: { id } });
};

const getMealById = async (id) => {
  return await prisma.meal.findUnique({ where: { id } });
};

const getPatientByUserId = async (userId) => {
  return await prisma.patient.findUnique({ where: { userId } });
};

const getNutritionistByUserId = async (userId) => {
  return await prisma.nutritionist.findUnique({ where: { userId } });
};

module.exports = {
  getAllPatientPlans,
  getPlanById,
  getNutritionistPlans,
  createPlan,
  updatePlan,
  deletePlan,
  createMeal,
  updateMeal,
  deleteMeal,
  getMealById,
  getPatientByUserId,
  getNutritionistByUserId,
};
