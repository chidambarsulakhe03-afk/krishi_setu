import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { createHash, randomBytes } from 'crypto';
import { User, IUserDocument } from '../models/User';
import { ExpertProfile } from '../models/ExpertProfile';
import { AuthSession } from '../models/AuthSession';
import { ENV } from '../config/env';
import { AuthRequest } from '../middlewares/auth';

const REFRESH_COOKIE = 'kisan_refresh';
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const cookieOptions = () => ({
  httpOnly: true,
  secure: ENV.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/api/auth',
  maxAge: SESSION_TTL_MS
});
const clearCookieOptions = () => {
  const { maxAge: _maxAge, ...options } = cookieOptions();
  return options;
};
const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');
const readCookie = (req: Request, name: string) => {
  const entry = req.headers.cookie?.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${name}=`));
  return entry ? decodeURIComponent(entry.slice(name.length + 1)) : undefined;
};

const issueSession = async (user: IUserDocument, req: Request, res: Response): Promise<string> => {
  const refreshToken = randomBytes(48).toString('hex');
  const userAgent = req.get('user-agent') || '';
  const deviceName = /android|iphone|ipad|mobile/i.test(userAgent) ? 'Mobile device' : 'Desktop device';
  const session = await AuthSession.create({
    userId: user._id,
    tokenHash: hashToken(refreshToken),
    deviceName,
    userAgent: userAgent.slice(0, 500),
    ipAddress: req.ip,
    lastActiveAt: new Date(),
    expiresAt: new Date(Date.now() + SESSION_TTL_MS)
  });
  res.cookie(REFRESH_COOKIE, refreshToken, cookieOptions());
  return jwt.sign({ id: user._id, sid: session.id }, ENV.JWT_SECRET, { expiresIn: '15m' });
};

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      name, uniqueId, email, phone, password, confirmPassword,
      role, roles, activeRole, language, address, farmDetails
    } = req.body;
    const doctorDetails = req.body.doctorDetails;

    if (!name || !uniqueId || !email || !phone || !password || !confirmPassword || !address?.district || !address?.state) {
      res.status(400).json({
        success: false,
        error: 'Please provide all mandatory fields, including a unique ID and password confirmation.',
        code: 'MISSING_FIELDS'
      });
      return;
    }

    const normalizedId = String(uniqueId).trim().toLowerCase();
    if (!/^[a-z0-9_]{3,30}$/.test(normalizedId)) {
      res.status(400).json({ success: false, error: 'Unique ID must be 3–30 letters, numbers, or underscores.', code: 'INVALID_UNIQUE_ID' });
      return;
    }

    if (password !== confirmPassword) {
      res.status(400).json({ success: false, error: 'Passwords do not match.', code: 'PASSWORD_MISMATCH' });
      return;
    }
    if (typeof password !== 'string' || password.length < 10 || !/[a-z]/.test(password) ||
      !/[A-Z]/.test(password) || !/\d/.test(password) || !/[^A-Za-z0-9]/.test(password)) {
      res.status(400).json({
        success: false,
        error: 'Password must be at least 10 characters and include uppercase, lowercase, number, and symbol characters.',
        code: 'WEAK_PASSWORD'
      });
      return;
    }

    const requestedRole = role || (Array.isArray(roles) && roles.length === 1 ? roles[0] : 'farmer');
    const normalizedRole = requestedRole === 'doctor' ? 'expert' : requestedRole;
    if (!['farmer', 'buyer', 'seller', 'expert'].includes(normalizedRole)) {
      res.status(400).json({ success: false, error: 'Select a supported account role.', code: 'INVALID_ROLE' });
      return;
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const normalizedPhone = String(phone).trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) || !/^\+?[0-9\s()-]{7,20}$/.test(normalizedPhone)) {
      res.status(400).json({ success: false, error: 'Enter a valid email address and mobile number.', code: 'INVALID_CONTACT' });
      return;
    }

    if (normalizedRole === 'expert') {
      const specializations = ['agronomist', 'veterinarian', 'soil_scientist', 'horticulturist', 'plant_pathologist', 'irrigation_expert'];
      const credentialUrls = Array.isArray(doctorDetails?.credentialUrls) ? doctorDetails.credentialUrls : [];
      const validCredentials = credentialUrls.every((value: unknown) => {
        try {
          return new URL(String(value)).protocol === 'https:';
        } catch {
          return false;
        }
      });
      if (!doctorDetails?.qualification || !specializations.includes(doctorDetails?.specialization) ||
        !Number.isFinite(Number(doctorDetails?.experienceYears)) || Number(doctorDetails.experienceYears) < 0 ||
        !validCredentials) {
        res.status(400).json({
          success: false,
          error: 'Doctor applications require a valid specialization, qualification, and experience. Credential links are optional, but must use HTTPS when provided.',
          code: 'DOCTOR_DETAILS_REQUIRED'
        });
        return;
      }
    }

    const existingUser = await User.findOne({
      $or: [{ uniqueId: normalizedId }, { email: normalizedEmail }, { phone: normalizedPhone }]
    });

    if (existingUser) {
      const code = existingUser.uniqueId === normalizedId ? 'UNIQUE_ID_TAKEN' : 'USER_ALREADY_EXISTS';
      res.status(409).json({
        success: false,
        error: code === 'UNIQUE_ID_TAKEN'
          ? 'This unique ID is already taken. Please choose another.'
          : 'An account with this email address or phone number is already registered.',
        code
      });
      return;
    }

    const roleList = [normalizedRole];
    const chosenActiveRole = roleList.includes(activeRole) ? activeRole : normalizedRole;

    const newUser = new User({
      name: String(name).trim(),
      uniqueId: normalizedId,
      email: normalizedEmail,
      phone: normalizedPhone,
      password,
      roles: roleList,
      activeRole: chosenActiveRole,
      language: language || 'en',
      address,
      farmDetails: farmDetails || { totalAcres: 0, primaryCrops: [] },
      isVerified: false
    });

    await newUser.save();
    if (normalizedRole === 'expert') {
      await ExpertProfile.create({
        userId: newUser._id,
        name: newUser.name,
        title: String(doctorDetails.title || doctorDetails.qualification).trim(),
        specialization: doctorDetails.specialization,
        qualification: String(doctorDetails.qualification).trim(),
        experienceYears: Number(doctorDetails.experienceYears),
        credentialUrls: (Array.isArray(doctorDetails.credentialUrls) ? doctorDetails.credentialUrls : []).map((url: string) => String(url).trim()),
        verificationStatus: 'pending',
        isVerified: false,
        languages: ['en'],
        consultationFee: 0,
        availableDays: [],
        bio: String(doctorDetails.bio || 'Doctor verification pending.').trim(),
        location: { district: address.district, state: address.state }
      });
    }

    const token = await issueSession(newUser, req, res);
    const userJson = newUser.toObject();
    delete userJson.password;

    res.status(201).json({
      success: true,
      message: 'Account registered successfully.',
      data: {
        token,
        user: userJson
      }
    });
  } catch (error: any) {
    if (error?.code === 11000) {
      res.status(409).json({ success: false, error: 'This unique ID or contact detail is already registered.', code: 'USER_ALREADY_EXISTS' });
      return;
    }
    res.status(500).json({ success: false, error: error.message, code: 'REGISTRATION_ERROR' });
  }
};

export const checkUniqueId = async (req: Request, res: Response): Promise<void> => {
  try {
    const uniqueId = String(req.query.uniqueId || '').trim().toLowerCase();
    if (!/^[a-z0-9_]{3,30}$/.test(uniqueId)) {
      res.status(400).json({ success: false, error: 'Unique ID must be 3-30 letters, numbers, or underscores.', code: 'INVALID_UNIQUE_ID' });
      return;
    }
    const exists = await User.exists({ uniqueId });
    res.status(200).json({ success: true, data: { available: !exists } });
  } catch {
    res.status(500).json({ success: false, error: 'Unable to check ID availability.', code: 'ID_CHECK_FAILED' });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { loginId, password } = req.body;

    if (typeof loginId !== 'string' || !loginId.trim() || typeof password !== 'string' || !password) {
      res.status(400).json({
        success: false,
        error: 'Please provide your login ID, email, or phone and password.',
        code: 'MISSING_CREDENTIALS'
      });
      return;
    }

    const normalized = loginId.trim().toLowerCase();
    const user = await User.findOne({
      $or: [
        { uniqueId: normalized },
        { email: normalized },
        { phone: loginId.trim() }
      ]
    }).select('+password +phone');

    if (!user || !(await user.comparePassword(password))) {
      res.status(401).json({
        success: false,
        error: 'Invalid unique ID or password.',
        code: 'INVALID_CREDENTIALS'
      });
      return;
    }

    if (user.isActive === false) {
      res.status(403).json({ success: false, error: 'This account is currently unavailable.', code: 'ACCOUNT_SUSPENDED' });
      return;
    }

    const token = await issueSession(user, req, res);
    const userJson = user.toObject();
    delete userJson.password;

    res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      data: {
        token,
        user: userJson
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message, code: 'LOGIN_ERROR' });
  }
};

const isAllowedOrigin = (req: Request) => {
  const origin = req.get('origin');
  return !origin || ENV.CLIENT_URL.split(',').map((value) => value.trim()).includes(origin);
};

export const refreshSession = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!isAllowedOrigin(req)) {
      res.status(403).json({ success: false, error: 'Request origin is not allowed.' });
      return;
    }
    const refreshToken = readCookie(req, REFRESH_COOKIE);
    if (!refreshToken) {
      res.status(401).json({ success: false, error: 'Session expired.', code: 'SESSION_EXPIRED' });
      return;
    }
    const tokenHash = hashToken(refreshToken);
    const session = await AuthSession.findOne({ tokenHash, revokedAt: null, expiresAt: { $gt: new Date() } }).select('+tokenHash');
    if (!session) {
      res.clearCookie(REFRESH_COOKIE, clearCookieOptions());
      res.status(401).json({ success: false, error: 'Session expired.', code: 'SESSION_EXPIRED' });
      return;
    }
    const user = await User.findById(session.userId).select('+phone');
    if (!user || user.isActive === false) {
      session.revokedAt = new Date();
      await session.save();
      res.clearCookie(REFRESH_COOKIE, clearCookieOptions());
      res.status(401).json({ success: false, error: 'Session expired.', code: 'SESSION_EXPIRED' });
      return;
    }

    const nextRefreshToken = randomBytes(48).toString('hex');
    const rotated = await AuthSession.updateOne(
      { _id: session._id, tokenHash, revokedAt: null },
      { $set: { tokenHash: hashToken(nextRefreshToken), lastActiveAt: new Date(), expiresAt: new Date(Date.now() + SESSION_TTL_MS) } }
    );
    if (rotated.modifiedCount !== 1) {
      res.status(401).json({ success: false, error: 'Session expired.', code: 'SESSION_EXPIRED' });
      return;
    }
    res.cookie(REFRESH_COOKIE, nextRefreshToken, cookieOptions());
    const token = jwt.sign({ id: user._id, sid: session.id }, ENV.JWT_SECRET, { expiresIn: '15m' });
    const userJson = user.toObject();
    delete userJson.password;
    res.status(200).json({ success: true, data: { token, user: userJson } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message, code: 'SESSION_REFRESH_ERROR' });
  }
};

export const logout = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!isAllowedOrigin(req)) {
      res.status(403).json({ success: false, error: 'Request origin is not allowed.' });
      return;
    }
    const refreshToken = readCookie(req, REFRESH_COOKIE);
    if (refreshToken) {
      await AuthSession.updateOne(
        { tokenHash: hashToken(refreshToken), revokedAt: null },
        { $set: { revokedAt: new Date() }, $unset: { tokenHash: 1 } }
      );
    }
    res.clearCookie(REFRESH_COOKIE, clearCookieOptions());
    res.status(200).json({ success: true });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getSessions = async (req: AuthRequest, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Authentication required.' });
    return;
  }
  try {
    const sessions = await AuthSession.find({ userId: req.user._id, revokedAt: null, expiresAt: { $gt: new Date() } })
      .select('deviceName userAgent createdAt lastActiveAt expiresAt')
      .sort({ lastActiveAt: -1 });
    res.status(200).json({
      success: true,
      data: { sessions: sessions.map((session) => ({ ...session.toObject(), current: session.id === req.sessionId })) }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const revokeSession = async (req: AuthRequest, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Authentication required.' });
    return;
  }
  try {
    const session = await AuthSession.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id, revokedAt: null },
      { $set: { revokedAt: new Date() }, $unset: { tokenHash: 1 } }
    );
    if (!session) {
      res.status(404).json({ success: false, error: 'Active session not found.' });
      return;
    }
    res.status(200).json({ success: true });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const revokeAllSessions = async (req: AuthRequest, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Authentication required.' });
    return;
  }
  try {
    await AuthSession.updateMany(
      { userId: req.user._id, revokedAt: null },
      { $set: { revokedAt: new Date() }, $unset: { tokenHash: 1 } }
    );
    res.clearCookie(REFRESH_COOKIE, clearCookieOptions());
    res.status(200).json({ success: true });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getMe = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Not authenticated.', code: 'UNAUTHENTICATED' });
      return;
    }
    const user = await User.findById(req.user._id).select('+phone');
    if (!user) {
      res.status(404).json({ success: false, error: 'User not found.', code: 'USER_NOT_FOUND' });
      return;
    }
    res.status(200).json({
      success: true,
      data: {
        user
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const updateProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Not authenticated.' });
      return;
    }

    const { name, uniqueId, language, address, farmDetails, activeRole } = req.body;
    const user = await User.findById(req.user._id).select('+phone');

    if (!user) {
      res.status(404).json({ success: false, error: 'User not found.' });
      return;
    }

    if (uniqueId && !user.uniqueId) {
      const normalizedId = String(uniqueId).trim().toLowerCase();
      if (!/^[a-z0-9_]{3,30}$/.test(normalizedId)) {
        res.status(400).json({ success: false, error: 'Unique ID must be 3-30 letters, numbers, or underscores.', code: 'INVALID_UNIQUE_ID' });
        return;
      }
      if (await User.exists({ uniqueId: normalizedId })) {
        res.status(409).json({ success: false, error: 'This unique ID is already taken.', code: 'UNIQUE_ID_TAKEN' });
        return;
      }
      user.uniqueId = normalizedId;
    }

    if (name) user.name = name;
    if (language && ['en', 'kn', 'hi', 'mr'].includes(language)) user.language = language;
    if (address) user.address = { ...user.address, ...address };
    if (farmDetails) user.farmDetails = { ...user.farmDetails, ...farmDetails };
    if (activeRole && user.roles.includes(activeRole)) user.activeRole = activeRole;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      data: { user }
    });
  } catch (error: any) {
    if (error?.code === 11000) {
      res.status(409).json({ success: false, error: 'This unique ID is already taken.', code: 'UNIQUE_ID_TAKEN' });
      return;
    }
    res.status(500).json({ success: false, error: error.message });
  }
};
