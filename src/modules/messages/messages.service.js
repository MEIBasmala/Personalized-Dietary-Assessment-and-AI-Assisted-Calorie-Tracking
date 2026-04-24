const messagesRepo = require('./messages.repository');

const getMyMessages = async (userId) => {
  const patient = await messagesRepo.getPatientByUserId(userId);
  if (!patient) throw new Error('Patient profile not found');
  return await messagesRepo.getMyMessages(patient.id);
};

const sendMessage = async (userId, { receiverId, content }) => {
  const patient = await messagesRepo.getPatientByUserId(userId);
  if (!patient) throw new Error('Patient profile not found');

  return await messagesRepo.sendMessage({
    senderId: patient.id,
    receiverId,
    content,
    isRead: false,
  });
};

const markAsRead = async (userId, messageId) => {
  const patient = await messagesRepo.getPatientByUserId(userId);
  if (!patient) throw new Error('Patient profile not found');

  const message = await messagesRepo.getMessageById(messageId);
  if (!message) throw new Error('Message not found');

  if (message.receiverId !== patient.id) throw new Error('Unauthorized');

  return await messagesRepo.markAsRead(messageId);
};

module.exports = { getMyMessages, sendMessage, markAsRead };