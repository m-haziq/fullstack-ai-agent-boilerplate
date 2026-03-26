import bcrypt from 'bcryptjs';
import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import config from '../../config';
import User from '../models/user';

async function login(req: Request, res: Response): Promise<any> {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  try {
    const user = await User.getUserByEmail(email);
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) return res.status(401).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ id: user.id, email: user.email, tenantId: user.tenantId }, config.jwtSecret, { expiresIn: '1h' });

    const { password: _password, ...safeUser } = user;
    return res.json({ user: safeUser, token });
  } catch (error) {
    console.error('Error during login:', error);
    return res.status(500).json({ message: 'Login failed' });
  }
}

async function signup(req: Request, res: Response): Promise<any> {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  try {
    const existingUser = await User.getUserByEmail(email);
    if (existingUser) return res.status(400).json({ message: 'User already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);

    // tenantId: in the MVP generator, override this with the project's tenant identifier.
    // Default: 'default' for single-tenant use. Extend by reading from req.headers['x-tenant-id'].
    const tenantId = (req.headers['x-tenant-id'] as string) ?? 'default';

    const user = await User.createUser({ email, password: hashedPassword, tenantId });

    const token = jwt.sign({ id: user.id, email: user.email, tenantId: user.tenantId }, config.jwtSecret, { expiresIn: '1h' });

    const { password: _password, ...safeUser } = user;
    return res.json({ user: safeUser, token });
  } catch (error) {
    console.error('Error during signup:', error);
    return res.status(500).json({ message: 'Registration failed' });
  }
}

export default { login, signup };
