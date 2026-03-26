import { prisma } from '../lib/prisma';

async function createUser(data: { email: string; password: string; tenantId: string }) {
  return prisma.user.create({ data });
}

async function getUserByEmail(email: string) {
  return prisma.user.findUnique({ where: { email } });
}

export default { createUser, getUserByEmail };
