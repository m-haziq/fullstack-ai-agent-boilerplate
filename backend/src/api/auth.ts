import bcrypt from 'bcryptjs';
import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import config from '../../config';
import User from '../models/user';

// Server-controlled tenant for the single-tenant base starter.
const DEFAULT_TENANT_ID = 'default';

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

    const token = jwt.sign(
      { id: user.id, email: user.email, tenantId: user.tenantId, role: user.role },
      config.jwtSecret,
      { expiresIn: '1h' },
    );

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

    // SECURITY: tenantId is server-controlled. We NEVER read it from a request
    // header on a public/unauthenticated endpoint — trusting `x-tenant-id` here
    // would let any signup join (and read/write) an arbitrary tenant.
    //
    // The base starter is single-tenant: every signup lands in the server-owned
    // 'default' tenant. To onboard users into an existing organization later,
    // issue a SIGNED INVITATION TOKEN (carrying the tenantId) and derive the
    // tenant from the verified token — never from a raw client header.
    const tenantId = DEFAULT_TENANT_ID;

    // SECURITY: role is server-controlled too — a public signup is always a
    // 'member'. Never derive 'admin' (or any elevated role) from client input.
    const user = await User.createUser({ email, password: hashedPassword, tenantId, role: 'member' });

    const token = jwt.sign(
      { id: user.id, email: user.email, tenantId: user.tenantId, role: user.role },
      config.jwtSecret,
      { expiresIn: '1h' },
    );

    const { password: _password, ...safeUser } = user;
    return res.json({ user: safeUser, token });
  } catch (error) {
    console.error('Error during signup:', error);
    return res.status(500).json({ message: 'Registration failed' });
  }
}

export default { login, signup };
