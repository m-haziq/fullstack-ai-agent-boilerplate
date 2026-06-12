import dotenv from 'dotenv';
dotenv.config();

const config = {
  port: Number(process.env.PORT) || 3000,
  jwtSecret: process.env.JWT_SECRET_KEY as string,
  // Optional startup admin seed (see seedAdmin in src/index.ts). When both are
  // set, an admin account is upserted on boot so apps have a usable login.
  adminEmail: process.env.ADMIN_EMAIL,
  adminPassword: process.env.ADMIN_PASSWORD,
  // DATABASE_URL is read directly by Prisma from .env — no need to pass it manually
};

export default config;
