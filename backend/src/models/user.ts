import { prisma } from '../lib/prisma';
import type { UserRole } from '../lib/authorize';

async function createUser(data: {
  email: string;
  password: string;
  tenantId: string;
  role?: UserRole;
}) {
  return prisma.user.create({ data });
}

async function getUserByEmail(email: string) {
  return prisma.user.findUnique({ where: { email } });
}

export default { createUser, getUserByEmail };
