import * as authService from '../services/authService.js';
import { validateStudentRegistration, validateTutorRegistration, validateLogin } from '../validators/authValidators.js';
import { revokeToken } from '../utils/cryptoUtils.js';

export async function registerStudent(req, res, next) {
  try {
    const validation = validateStudentRegistration(req.body);
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: validation.errors[0] || 'Invalid registration details.',
        errors: validation.errors
      });
    }

    const result = await authService.registerStudent(validation.data);
    return res.status(201).json({
      success: true,
      message: 'Student account registered successfully.',
      data: result
    });
  } catch (error) {
    return next(error);
  }
}

export async function registerTutor(req, res, next) {
  try {
    const validation = validateTutorRegistration(req.body);
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: validation.errors[0] || 'Invalid tutor registration details.',
        errors: validation.errors
      });
    }

    const result = await authService.registerTutor(validation.data);
    return res.status(201).json({
      success: true,
      message: 'Tutor application registered. Status is pending administrator verification.',
      data: result
    });
  } catch (error) {
    return next(error);
  }
}

export async function login(req, res, next) {
  try {
    const validation = validateLogin(req.body);
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: validation.errors[0] || 'Identifier and password are required.',
        errors: validation.errors
      });
    }

    const result = await authService.loginUser(validation.data);
    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      data: result
    });
  } catch (error) {
    return next(error);
  }
}

export async function getMe(req, res, next) {
  try {
    const userProfile = await authService.getUserProfile(req.user._id);
    return res.status(200).json({
      success: true,
      data: userProfile
    });
  } catch (error) {
    return next(error);
  }
}


export async function logout(req, res) {
  const authHeader = req.headers.authorization;
  let token = null;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }

  if (token) {
    revokeToken(token);
  }

  return res.status(200).json({
    success: true,
    message: 'Logged out successfully.'
  });
}
