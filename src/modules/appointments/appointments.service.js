const appointmentsRepo = require('./appointments.repository');
const sendEmail = require('../../config/email');

//  Get Patient Appointments 
const getPatientAppointments = async (userId) => {
  const patient = await appointmentsRepo.getPatientByUserId(userId);
  if (!patient) throw new Error('Patient profile not found');
  return await appointmentsRepo.getPatientAppointments(patient.id);
};

//  Get Nutritionist Appointments 
const getNutritionistAppointments = async (userId) => {
  const nutritionist = await appointmentsRepo.getNutritionistByUserId(userId);
  if (!nutritionist) throw new Error('Nutritionist profile not found');
  return await appointmentsRepo.getNutritionistAppointments(nutritionist.id);
};

//  Book Appointment 
const bookAppointment = async (userId, { slotId, nutritionistId }) => {
  const patient = await appointmentsRepo.getPatientByUserId(userId);
  if (!patient) throw new Error('Patient profile not found');

  
  const slot = await appointmentsRepo.getSlotById(slotId);
  if (!slot) throw new Error('Slot not found');
  if (slot.isBooked) throw new Error('Slot is already booked');

 
  const jitsiLink = `https://meet.jit.si/nutritrack-${Date.now()}`;


  const appointment = await appointmentsRepo.createAppointment({
    patientId: patient.id,
    nutritionistId,
    slotId,
    status: 'PENDING',
    jitsiLink,
  });


  await appointmentsRepo.markSlotBooked(slotId, true);


  try {
    const patientUser = await require('../users/users.repository').findById(userId);
    await sendEmail({
      to: patientUser.email,
      subject: 'KhabirLens — Appointment Booked 📅',
      html: `<h2>Appointment Booked!</h2>
             <p>Your appointment has been booked successfully.</p>
             <p>Date: ${slot.date.toLocaleDateString()}</p>
             <p>Time: ${slot.startTime} - ${slot.endTime}</p>
             <p>Jitsi Link: <a href="${jitsiLink}">${jitsiLink}</a></p>`,
    });
  } catch (emailError) {
    console.log('Email failed:', emailError.message);
  }

  return appointment;
};

//  Confirm Appointment 
const confirmAppointment = async (userId, appointmentId) => {
  const nutritionist = await appointmentsRepo.getNutritionistByUserId(userId);
  if (!nutritionist) throw new Error('Nutritionist profile not found');

  const appointment = await appointmentsRepo.getAppointmentById(appointmentId);
  if (!appointment) throw new Error('Appointment not found');

  if (appointment.nutritionistId !== nutritionist.id) throw new Error('Unauthorized');
  if (appointment.status !== 'PENDING') throw new Error('Appointment is not pending');

  return await appointmentsRepo.updateAppointmentStatus(appointmentId, { status: 'CONFIRMED' });
};

//  Cancel Appointment 
const cancelAppointment = async (userId, appointmentId, role) => {
  const appointment = await appointmentsRepo.getAppointmentById(appointmentId);
  if (!appointment) throw new Error('Appointment not found');


  if (role === 'PATIENT') {
    const patient = await appointmentsRepo.getPatientByUserId(userId);
    if (appointment.patientId !== patient.id) throw new Error('Unauthorized');
  } else if (role === 'NUTRITIONIST') {
    const nutritionist = await appointmentsRepo.getNutritionistByUserId(userId);
    if (appointment.nutritionistId !== nutritionist.id) throw new Error('Unauthorized');
  }

  if (appointment.status === 'COMPLETED') throw new Error('Cannot cancel a completed appointment');


  await appointmentsRepo.markSlotBooked(appointment.slotId, false);

  return await appointmentsRepo.updateAppointmentStatus(appointmentId, { status: 'CANCELLED' });
};

//  Complete Appointment 
const completeAppointment = async (userId, appointmentId, notes) => {
  const nutritionist = await appointmentsRepo.getNutritionistByUserId(userId);
  if (!nutritionist) throw new Error('KhabirLens profile not found');

  const appointment = await appointmentsRepo.getAppointmentById(appointmentId);
  if (!appointment) throw new Error('Appointment not found');

  if (appointment.nutritionistId !== nutritionist.id) throw new Error('Unauthorized');
  if (appointment.status !== 'CONFIRMED') throw new Error('Appointment is not confirmed');

  return await appointmentsRepo.updateAppointmentStatus(appointmentId, {
    status: 'COMPLETED',
    notes: notes || null,
  });
};

module.exports = {
  getPatientAppointments,
  getNutritionistAppointments,
  bookAppointment,
  confirmAppointment,
  cancelAppointment,
  completeAppointment,
};