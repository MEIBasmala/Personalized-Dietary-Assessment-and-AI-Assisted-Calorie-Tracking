const prisma = require('../../config/db');

const getMyMessages = async (patientId) => {
  return await prisma.message.findMany({
    where: {
      OR: [{ senderId: patientId }, { receiverId: patientId }],
    },
    orderBy: { sentAt: 'desc' },
  });
};

const sendMessage = async (data) => {
  return await prisma.message.create({ data });
};

const markAsRead = async (id) => {
  return await prisma.message.update({
    where: { id },
    data: { isRead: true },
  });
};

const getMessageById = async (id) => {
  return await prisma.message.findUnique({ where: { id } });
};

const getPatientByUserId = async (userId) => {
  return await prisma.patient.findUnique({ where: { userId } });
};

const getNutritionistByUserId = async (userId) => {
  return await prisma.nutritionist.findUnique({ where: { userId } });
};

module.exports = {
  getMyMessages,
  sendMessage,
  markAsRead,
  getMessageById,
  getPatientByUserId,
  getNutritionistByUserId,
};