const foodLogsRepo = require('./food-logs.repository');
const axios = require('axios');

const getMyFoodLogs = async (userId) => {
  const patient = await foodLogsRepo.getPatientByUserId(userId);
  if (!patient) throw new Error('Patient profile not found');
  return await foodLogsRepo.getFoodLogs(patient.id);
};

const getFoodLogById = async (userId, logId) => {
  const patient = await foodLogsRepo.getPatientByUserId(userId);
  if (!patient) throw new Error('Patient profile not found');

  const log = await foodLogsRepo.getFoodLogById(logId);
  if (!log) throw new Error('Food log not found');
  if (log.patientId !== patient.id) throw new Error('Unauthorized');

  return log;
};

const uploadMealImage = async (userId, imageUrl) => {
  const patient = await foodLogsRepo.getPatientByUserId(userId);
  if (!patient) throw new Error('Patient profile not found');

  let detectedFoods = null;
  let totalCalories = null;
  let confidenceScore = null;
  let aiEstimationData = null;

  // استدعاء AI Service
  try {
    const startTime = Date.now();
    const response = await axios.post(`${process.env.AI_SERVICE_URL}/predict`, {
      image_url: imageUrl,
    });
    const processingTime = (Date.now() - startTime) / 1000;

    detectedFoods = response.data.detected_foods;
    totalCalories = response.data.total_calories;
    confidenceScore = response.data.confidence_score;

    aiEstimationData = {
      modelVersion: response.data.model_version || 'YOLOv8',
      detectedItems: detectedFoods,
      processingTime,
      warning: confidenceScore < 0.7,
    };
  } catch (aiError) {
    console.log('AI Service unavailable:', aiError.message);
  }

  // إنشاء Food Log
  const foodLog = await foodLogsRepo.createFoodLog({
    patientId: patient.id,
    imageUrl,
    detectedFoods,
    totalCalories,
    confidenceScore,
  });

  // إنشاء AI Estimation إذا نجح الـ AI
  if (aiEstimationData) {
    await foodLogsRepo.createAIEstimation({
      foodLogId: foodLog.id,
      ...aiEstimationData,
    });
  }

  return await foodLogsRepo.getFoodLogById(foodLog.id);
};

const deleteFoodLog = async (userId, logId) => {
  const patient = await foodLogsRepo.getPatientByUserId(userId);
  if (!patient) throw new Error('Patient profile not found');

  const log = await foodLogsRepo.getFoodLogById(logId);
  if (!log) throw new Error('Food log not found');
  if (log.patientId !== patient.id) throw new Error('Unauthorized');

  return await foodLogsRepo.deleteFoodLog(logId);
};

module.exports = {
  getMyFoodLogs,
  getFoodLogById,
  uploadMealImage,
  deleteFoodLog,
};