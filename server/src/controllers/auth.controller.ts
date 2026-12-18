import { Request, Response } from 'express';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { getDbPool } from '../database/db.js';
import { env } from '../config/env.js';
import { AuthRequest } from '../middlewares/auth.middleware.js';
import { sendPasswordResetEmail } from '../services/mail.service.js';

function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!domain) return '***';
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}***@${domain}`;
}

export const registerSchema = z.object({
  username: z.string().min(2, 'Username must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['viewer', 'guest']).optional().default('viewer'),
});

export const loginSchema = z.object({
  email: z.string().min(1, 'Please enter email or username'),
  password: z.string().min(1, 'Please enter password'),
});

export const forgotPasswordSchema = z.object({
  identifier: z.string().email('Please enter a valid email address'),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Reset token is required'),
  newPassword: z.string().min(6, 'Password must be at least 6 characters'),
});

export async function register(req: Request, res: Response) {
  const { username, email, password, role } = req.body;
  const pool = await getDbPool();

  try {
    const [existingEmail]: any = await pool.query(
      'SELECT id FROM users WHERE email = ? LIMIT 1',
      [email]
    );
    if (existingEmail.length > 0) {
      return res.status(409).json({ success: false, message: 'User with this email already exists' });
    }

    const [existingUsername]: any = await pool.query(
      'SELECT id FROM users WHERE username = ? LIMIT 1',
      [username]
    );
    if (existingUsername.length > 0) {
      return res.status(409).json({ success: false, message: 'Username is already taken' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const [result]: any = await pool.query(
      'INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [username, email, passwordHash, role || 'viewer']
    );

    const userId = result.insertId;
    const userRole = role || 'viewer';

    const token = jwt.sign(
      { id: userId, email, role: userRole, username },
      env.JWT.SECRET,
      { expiresIn: env.JWT.EXPIRES_IN as any }
    );

    return res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user: { id: userId, username, email, role: userRole },
    });
  } catch (err: any) {
    console.error('[Auth register error]:', err);
    return res.status(500).json({ success: false, message: 'Server error during registration' });
  }
}

export async function login(req: Request, res: Response) {
  const { email, password } = req.body;
  const identifier = email ? email.trim() : '';
  const pool = await getDbPool();

  try {
    const [rows]: any = await pool.query(
      'SELECT id, username, email, password_hash, role FROM users WHERE email = ? OR username = ? LIMIT 1',
      [identifier, identifier]
    );

    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Incorrect email/username or password' });
    }

    const user = rows[0];
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Incorrect email/username or password',
      });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, username: user.username },
      env.JWT.SECRET,
      { expiresIn: env.JWT.EXPIRES_IN as any }
    );

    return res.json({
      success: true,
      message: 'Login successful',
      token,
      user: { id: user.id, username: user.username, email: user.email, role: user.role },
    });
  } catch (err: any) {
    console.error('[Auth login error]:', err);
    return res.status(500).json({ success: false, message: 'Server error during login' });
  }
}

export async function getMe(req: AuthRequest, res: Response) {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }

  const pool = await getDbPool();
  try {
    const [rows]: any = await pool.query(
      'SELECT id, username, email, role, created_at FROM users WHERE id = ? LIMIT 1',
      [req.user.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    return res.json({ success: true, user: rows[0] });
  } catch (err: any) {
    console.error('[Auth getMe error]:', err);
    return res.status(500).json({ success: false, message: 'Error fetching user profile' });
  }
}

export async function forgotPassword(req: Request, res: Response) {
  const identifier = (req.body.identifier || '').trim();
  const pool = await getDbPool();

  try {
    const [rows]: any = await pool.query(
      'SELECT id, username, email FROM users WHERE email = ? LIMIT 1',
      [identifier]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No account found with that email',
      });
    }

    const user = rows[0];
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000)
      .toISOString()
      .slice(0, 19)
      .replace('T', ' ');

    await pool.query('UPDATE password_resets SET used = 1 WHERE user_id = ? AND used = 0', [user.id]);
    await pool.query(
      'INSERT INTO password_resets (user_id, token, expires_at) VALUES (?, ?, ?)',
      [user.id, token, expiresAt]
    );

    await sendPasswordResetEmail(user.email, user.username, token);

    return res.json({
      success: true,
      message: 'Password reset link has been sent. Please check your email.',
    });
  } catch (err: any) {
    console.error('[Auth forgotPassword error]:', err);
    return res.status(500).json({ success: false, message: 'Failed to send password reset email' });
  }
}

export async function resetPassword(req: Request, res: Response) {
  const { token, newPassword } = req.body;
  const pool = await getDbPool();

  try {
    const [rows]: any = await pool.query(
      'SELECT id, user_id, expires_at, used FROM password_resets WHERE token = ? LIMIT 1',
      [token]
    );

    if (rows.length === 0 || rows[0].used) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or already used password reset link',
      });
    }

    const record = rows[0];
    const rawExp = record.expires_at;
    const expiresTime =
      rawExp instanceof Date
        ? rawExp.getTime()
        : new Date(String(rawExp).replace(' ', 'T') + (String(rawExp).includes('Z') ? '' : 'Z')).getTime();
    if (isNaN(expiresTime) || expiresTime < Date.now()) {
      return res.status(400).json({
        success: false,
        message: 'Password reset link has expired. Please request a new one.',
      });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, record.user_id]);
    await pool.query('UPDATE password_resets SET used = 1 WHERE id = ?', [record.id]);

    return res.json({
      success: true,
      message: 'Password has been updated successfully. You can now sign in.',
    });
  } catch (err: any) {
    console.error('[Auth resetPassword error]:', err);
    return res.status(500).json({ success: false, message: 'Failed to reset password' });
  }
}
