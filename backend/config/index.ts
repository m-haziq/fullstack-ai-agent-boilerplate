import dotenv from 'dotenv';
dotenv.config();

const config = {
  port: Number(process.env.PORT) || 3000,
  jwtSecret: process.env.JWT_SECRET_KEY as string,
  // DATABASE_URL is read directly by Prisma from .env — no need to pass it manually
};

export default config;
