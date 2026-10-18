import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { User, IUserDocument } from '../models/User';
import { ENV } from '../config/env';
import { AuthRequest } from '../middlewares/auth';

const generateToken = (user: IUserDocument): string => {
  return jwt.sign(
    { id: user._id, roles: user.roles, activeRole: user.activeRole },
    ENV.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, phone, password, roles, activeRole, language, address, farmDetails } = req.body;

    if (!name || !email || !phone || !password || !address?.district || !address?.state) {
      res.status(400).json({
        success: false,
        error: 'Please provide all mandatory fields: name, email, phone, password, district, and state.',
        code: 'MISSING_FIELDS'
      });
      return;
    }

    const existingUser = await User.findOne({
      $or: [{ email: email.toLowerCase() }, { phone }]
    });

    if (existingUser) {
      res.status(409).json({
        success: false,
        error: 'An account with this email address or phone number is already registered.',
        code: 'USER_ALREADY_EXISTS'
      });
      return;
    }

    const roleList = Array.isArray(roles) && roles.length > 0 ? roles : ['farmer'];
    const chosenActiveRole = activeRole && roleList.includes(activeRole) ? activeRole : roleList[0];

    const newUser = new User({
      name,
      email: email.toLowerCase(),
      phone,
      password,
      roles: roleList,
      activeRole: chosenActiveRole,
      language: language || 'en',
      address,
      farmDetails: farmDetails || { totalAcres: 0, primaryCrops: [] },
      isVerified: roleList.includes('admin') // Admin auto-verified in dev
    });

    await newUser.save();

    const token = generateToken(newUser);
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
    res.status(500).json({ success: false, error: error.message, code: 'REGISTRATION_ERROR' });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { loginId, password } = req.body;

    if (!loginId || !password) {
      res.status(400).json({
        success: false,
        error: 'Please provide phone or email and password.',
        code: 'MISSING_CREDENTIALS'
      });
      return;
    }

    const normalized = loginId.trim().toLowerCase();
    const user = await User.findOne({
      $or: [{ email: normalized }, { phone: loginId.trim() }]
    }).select('+password');

    if (!user) {
      res.status(401).json({
        success: false,
        error: 'Invalid login credentials. User account not found.',
        code: 'INVALID_CREDENTIALS'
      });
      return;
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      res.status(401).json({
        success: false,
        error: 'Invalid password. Please check your credentials.',
        code: 'INVALID_PASSWORD'
      });
      return;
    }

    const token = generateToken(user);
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

export const getMe = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Not authenticated.', code: 'UNAUTHENTICATED' });
      return;
    }
    res.status(200).json({
      success: true,
      data: {
        user: req.user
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

    const { name, language, address, farmDetails, activeRole } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      res.status(404).json({ success: false, error: 'User not found.' });
      return;
    }

    if (name) user.name = name;
    if (language && ['en', 'kn'].includes(language)) user.language = language;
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
    res.status(500).json({ success: false, error: error.message });
  }
};
