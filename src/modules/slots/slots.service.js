const slotsRepo = require('./slots.repository');

//  Get All Available Slots 
const getAllSlots = async () => {
  return await slotsRepo.getAllSlots();
};

//  Get My Slots (Nutritionist) 
const getMySlots = async (userId) => {
  const nutritionist = await slotsRepo.getNutritionistByUserId(userId);
  if (!nutritionist) throw new Error('Nutritionist profile not found');
  return await slotsRepo.getNutritionistSlots(nutritionist.id);
};

//  Create Slot 
const createSlot = async (userId, { date, startTime, endTime }) => {
  const nutritionist = await slotsRepo.getNutritionistByUserId(userId);
  if (!nutritionist) throw new Error('Nutritionist profile not found');

  return await slotsRepo.createSlot({
    nutritionistId: nutritionist.id,
    date: new Date(date),
    startTime,
    endTime,
    isBooked: false,
  });
};

//  Delete Slot 
const deleteSlot = async (userId, slotId) => {
  const nutritionist = await slotsRepo.getNutritionistByUserId(userId);
  if (!nutritionist) throw new Error('Nutritionist profile not found');

  const slot = await slotsRepo.getSlotById(slotId);
  if (!slot) throw new Error('Slot not found');

  if (slot.nutritionistId !== nutritionist.id) {
    throw new Error('Unauthorized');
  }

  if (slot.isBooked) {
    throw new Error('Cannot delete a booked slot');
  }

  return await slotsRepo.deleteSlot(slotId);
};

module.exports = {
  getAllSlots,
  getMySlots,
  createSlot,
  deleteSlot,
};