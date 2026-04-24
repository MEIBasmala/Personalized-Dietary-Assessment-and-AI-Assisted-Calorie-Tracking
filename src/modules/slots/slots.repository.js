const prisma = require('../../config/db');

//  Get All Available Slots 
const getAllSlots = async () => {
  return await prisma.availableSlot.findMany({
    where: { isBooked: false },
    include: {
      nutritionist: {
        include: {
          user: {
            select: { id: true, fullName: true, email: true },
          },
        },
      },
    },
    orderBy: { date: 'asc' },
  });
};

//  Get Nutritionist Slots 
const getNutritionistSlots = async (nutritionistId) => {
  return await prisma.availableSlot.findMany({
    where: { nutritionistId },
    orderBy: { date: 'asc' },
  });
};

//  Get Slot by ID 
const getSlotById = async (id) => {
  return await prisma.availableSlot.findUnique({
    where: { id },
    include: { nutritionist: true },
  });
};

//  Create Slot 
const createSlot = async (data) => {
  return await prisma.availableSlot.create({ data });
};

//  Delete Slot 
const deleteSlot = async (id) => {
  return await prisma.availableSlot.delete({ where: { id } });
};

//  Get Nutritionist by UserID 
const getNutritionistByUserId = async (userId) => {
  return await prisma.nutritionist.findUnique({ where: { userId } });
};

module.exports = {
  getAllSlots,
  getNutritionistSlots,
  getSlotById,
  createSlot,
  deleteSlot,
  getNutritionistByUserId,
};