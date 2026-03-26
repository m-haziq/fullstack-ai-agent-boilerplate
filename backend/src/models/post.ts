import { prisma } from '../lib/prisma';

async function create(data: { title: string; content?: string; userId: number; tenantId: string }) {
  return prisma.post.create({ data });
}

async function update(id: number, data: { title?: string; content?: string }) {
  return prisma.post.update({ where: { id }, data });
}

async function deleteOne(id: number) {
  return prisma.post.delete({ where: { id } });
}

async function findByUser(userId: number) {
  return prisma.post.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
}

export default { create, update, deleteOne, findByUser };
