const prisma = require('../../config/db');

//  Get Patient Appointments 
const getPatientAppointments = async (patientId) => {
  return await prisma.appointment.findMany({
    where: { patientId },
    include: {
      nutritionist: { include: { user: { select: { id: true, fullName: true, email: true } } } },
      slot: true,
    },
    orderBy: { createdAt: 'desc' },
  });
};

//  Get Nutritionist Appointments 
const getNutritionistAppointments = async (nutritionistId) => {
  return await prisma.appointment.findMany({
    where: { nutritionistId },
    include: {
      patient: { include: { user: { select: { id: true, fullName: true, email: true } } } },
      slot: true,
    },
    orderBy: { createdAt: 'desc' },
  });
};

//  Get Appointment by ID 
const getAppointmentById = async (id) => {
  return await prisma.appointment.findUnique({
    where: { id },
    include: {
      patient: { include: { user: true } },
      nutritionist: { include: { user: true } },
      slot: true,
    },
  });
};

//  Create Appointment 
const createAppointment = async (data) => {
  return await prisma.appointment.create({
    data,
    include: {
      nutritionist: { include: { user: { select: { id: true, fullName: true, email: true } } } },
      slot: true,
    },
  });
};

//  Update Appointment Status 
const updateAppointmentStatus = async (id, data) => {
  return await prisma.appointment.update({
    where: { id },
    data,
    include: { slot: true },
  });
};

//  Mark Slot as Booked 
const markSlotBooked = async (slotId, isBooked) => {
  return await prisma.availableSlot.update({
    where: { id: slotId },
    data: { isBooked },
  });
};

//  Get Patient by UserID 
const getPatientByUserId = async (userId) => {
  return await prisma.patient.findUnique({ where: { userId } });
};

//  Get Nutritionist by UserID 
const getNutritionistByUserId = async (userId) => {
  return await prisma.nutritionist.findUnique({ where: { userId } });
};

//  Get Slot by ID 
const getSlotById = async (id) => {
  return await prisma.availableSlot.findUnique({ where: { id } });
};

module.exports = {
  getPatientAppointments,
  getNutritionistAppointments,
  getAppointmentById,
  createAppointment,
  updateAppointmentStatus,
  markSlotBooked,
  getPatientByUserId,
  getNutritionistByUserId,
  getSlotById,
};