import User from '../models/user.js';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { sendRegistrationNotification, sendLoginNotification } from '../services/emailService.js';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_resume_analyzer_secret_key_123';

export const register = async (req, res) => {
  try {
    const name = req.body.name?.trim();
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Please enter all fields (name, email, password)' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long' });
    }

    // Check for existing user
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'User with this email already exists' });
    }

    // Create user
    const newUser = await User.create({
      name,
      email,
      password,
      avatar: ''
    });

    // Send email registration notification (in background)
    sendRegistrationNotification(newUser)
      .then(res => console.log('✅ Registration email action finished:', res))
      .catch(err => console.error('❌ Registration email notify error:', err));

    // Generate token
    const token = jwt.sign({ id: newUser._id }, JWT_SECRET, { expiresIn: '7d' });

    console.log(`👤 New user registered: ${newUser.email}`);

    return res.status(201).json({
      token,
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        avatar: newUser.avatar || '',
        createdAt: newUser.createdAt
      }
    });
  } catch (error) {
    console.error('❌ Registration error:', error);
    return res.status(500).json({ error: error.message || 'Server error during registration' });
  }
};

export const login = async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password;

    if (!email || !password) {
      return res.status(400).json({ error: 'Please provide email and password' });
    }

    // Check for user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: 'Invalid credentials. User not found.' });
    }

    // Validate password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid credentials. Password mismatch.' });
    }

    // Send email login notification (in background)
    sendLoginNotification(user)
      .then(res => console.log('✅ Login email action finished:', res))
      .catch(err => console.error('❌ Login email notify error:', err));

    // Generate token
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });

    console.log(`🔓 User logged in: ${user.email}`);

    return res.status(200).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar || '',
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    console.error('❌ Login error:', error);
    return res.status(500).json({ error: error.message || 'Server error during login' });
  }
};

export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User profile not found' });
    }

    return res.status(200).json({
      id: user._id,
      name: user.name,
      email: user.email,
      avatar: user.avatar || '',
      createdAt: user.createdAt
    });
  } catch (error) {
    console.error('❌ Profile fetch error:', error);
    return res.status(500).json({ error: 'Server error retrieving profile info' });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, email, avatar } = req.body;

    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required' });
    }

    // Check if email duplicate exists
    const existingUser = await User.findOne({ email });
    if (existingUser && existingUser._id.toString() !== userId) {
      return res.status(400).json({ error: 'This email is already in use by another account.' });
    }

    // Update details (handles fallback automatically via UserWrapper method)
    const updatedUser = await User.findByIdAndUpdate(userId, { name, email, avatar });

    if (!updatedUser) {
      return res.status(404).json({ error: 'User account not found' });
    }

    console.log(`👤 Profile updated for: ${updatedUser.email}`);

    return res.status(200).json({
      id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      avatar: updatedUser.avatar || '',
      createdAt: updatedUser.createdAt
    });
  } catch (error) {
    console.error('❌ Profile update error:', error);
    return res.status(500).json({ error: error.message || 'Server error updating profile details' });
  }
};
