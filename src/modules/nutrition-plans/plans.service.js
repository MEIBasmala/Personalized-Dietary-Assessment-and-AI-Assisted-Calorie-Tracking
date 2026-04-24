const plansRepo = require('./plans.repository');
const sendEmail = require('../../config/email');

const getMyPlans = async (userId, role) => {
  if (role === 'PATIENT') {
    const patient = await plansRepo.getPatientByUserId(userId);
    if (!patient) throw new Error('Patient profile not found');
    return await plansRepo.getAllPatientPlans(patient.id);
  }
  if (role === 'NUTRITIONIST') {
    const nutritionist = await plansRepo.getNutritionistByUserId(userId);
    if (!nutritionist) throw new Error('Nutritionist profile not found');
    return await plansRepo.getNutritionistPlans(nutritionist.id);
  }
};

const getPlanById = async (id) => {
  const plan = await plansRepo.getPlanById(id);
  if (!plan) throw new Error('Plan not found');
  return plan;
};

const createPlan = async (userId, { patientId, startDate, endDate }) => {
  const nutritionist = await plansRepo.getNutritionistByUserId(userId);
  if (!nutritionist) throw new Error('Nutritionist profile not found');

  const plan = await plansRepo.createPlan({
    patientId,
    nutritionistId: nutritionist.id,
    startDate: new Date(startDate),
    endDate: new Date(endDate),
    status: 'DRAFT',
  });

  try {
    const patient = await require('../users/users.repository').findById(
      (await plansRepo.getPatientByUserId(patientId))?.userId
    );
    await sendEmail({
      to: patient?.email,
      subject: 'NutriTrack — New Nutrition Plan 🥗',
      html: `<h2>New Nutrition Plan!</h2>
             <p>Your nutritionist has created a new nutrition plan for you.</p>`,
    });
  } catch (e) {
    console.log('Email failed:', e.message);
  }

  return plan;
};

const updatePlan = async (userId, planId, data) => {
  const nutritionist = await plansRepo.getNutritionistByUserId(userId);
  if (!nutritionist) throw new Error('Nutritionist profile not found');

  const plan = await plansRepo.getPlanById(planId);
  if (!plan) throw new Error('Plan not found');
  if (plan.nutritionistId !== nutritionist.id) throw new Error('Unauthorized');

  return await plansRepo.updatePlan(planId, data);
};

const deletePlan = async (userId, planId) => {
  const nutritionist = await plansRepo.getNutritionistByUserId(userId);
  if (!nutritionist) throw new Error('Nutritionist profile not found');

  const plan = await plansRepo.getPlanById(planId);
  if (!plan) throw new Error('Plan not found');
  if (plan.nutritionistId !== nutritionist.id) throw new Error('Unauthorized');

  return await plansRepo.deletePlan(planId);
};

const addMeal = async (userId, planId, { dayNumber, mealType, instructions }) => {
  const nutritionist = await plansRepo.getNutritionistByUserId(userId);
  if (!nutritionist) throw new Error('Nutritionist profile not found');

  const plan = await plansRepo.getPlanById(planId);
  if (!plan) throw new Error('Plan not found');
  if (plan.nutritionistId !== nutritionist.id) throw new Error('Unauthorized');

  return await plansRepo.createMeal({ planId, dayNumber, mealType, instructions });
};

const updateMeal = async (userId, planId, mealId, data) => {
  const nutritionist = await plansRepo.getNutritionistByUserId(userId);
  if (!nutritionist) throw new Error('Nutritionist profile not found');

  const plan = await plansRepo.getPlanById(planId);
  if (!plan) throw new Error('Plan not found');
  if (plan.nutritionistId !== nutritionist.id) throw new Error('Unauthorized');

  const meal = await plansRepo.getMealById(mealId);
  if (!meal) throw new Error('Meal not found');

  return await plansRepo.updateMeal(mealId, data);
};

const deleteMeal = async (userId, planId, mealId) => {
  const nutritionist = await plansRepo.getNutritionistByUserId(userId);
  if (!nutritionist) throw new Error('Nutritionist profile not found');

  const plan = await plansRepo.getPlanById(planId);
  if (!plan) throw new Error('Plan not found');
  if (plan.nutritionistId !== nutritionist.id) throw new Error('Unauthorized');

  return await plansRepo.deleteMeal(mealId);
};

module.exports = {
  getMyPlans,
  getPlanById,
  createPlan,
  updatePlan,
  deletePlan,
  addMeal,
  updateMeal,
  deleteMeal,
};