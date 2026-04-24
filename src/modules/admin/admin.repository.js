const prisma = require('../../config/db');

const getAllPatients = async () => {
  return await prisma.patient.findMany({
    include: { user: { select: { id: true, fullName: true, email: true, isActive: true, createdAt: true } } },
    orderBy: { id: 'desc' },
  });
};

const getAllNutritionists = async () => {
  return await prisma.nutritionist.findMany({
    include: { user: { select: { id: true, fullName: true, email: true, isActive: true, createdAt: true } } },
    orderBy: { id: 'desc' },
  });
};

const toggleUserStatus = async (userId, isActive) => {
  return await prisma.user.update({
    where: { id: userId },
    data: { isActive },
  });
};

const deleteUser = async (userId) => {
  return await prisma.user.delete({ where: { id: userId } });
};

const createNutritionist = async ({ fullName, email, password, specialization, bio }) => {
  const user = await prisma.user.create({
    data: { fullName, email, password, role: 'NUTRITIONIST' },
  });
  await prisma.nutritionist.create({
    data: { userId: user.id, specialization, bio },
  });
  return user;
};

const getStatistics = async () => {
  const [patients, nutritionists, subscriptions, payments] = await Promise.all([
    prisma.patient.count(),
    prisma.nutritionist.count(),
    prisma.subscription.count({ where: { status: 'ACTIVE' } }),
    prisma.payment.aggregate({ where: { status: 'SUCCESS' }, _sum: { amount: true } }),
  ]);
  return {
    totalPatients: patients,
    totalNutritionists: nutritionists,
    activeSubscriptions: subscriptions,
    totalRevenue: payments._sum.amount || 0,
  };
};

const getAuditLogs = async () => {
  return await prisma.auditLog.findMany({
    include: { admin: { include: { user: { select: { fullName: true } } } } },
    orderBy: { performedAt: 'desc' },
    take: 100,
  });
};

const createAuditLog = async (adminId, action, targetType, targetId) => {
  return await prisma.auditLog.create({
    data: { adminId, action, targetType, targetId },
  });
};

const getAdminByUserId = async (userId) => {
  return await prisma.admin.findUnique({ where: { userId } });
};

const getPatientById = async (id) => {
  return await prisma.patient.findUnique({
    where: { id },
    include: { user: true },
  });
};

const getNutritionistById = async (id) => {
  return await prisma.nutritionist.findUnique({
    where: { id },
    include: { user: true },
  });
};

module.exports = {
  getAllPatients, getAllNutritionists, toggleUserStatus,
  deleteUser, createNutritionist, getStatistics, getAuditLogs,
  createAuditLog, getAdminByUserId, getPatientById, getNutritionistById,
};