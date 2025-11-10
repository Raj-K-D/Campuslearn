const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const dataAccess = require('../models/dataAccess');
const config = require('../config');
const { successResponse, errorResponse } = require('../utils/helpers');


/**
 * Generate JWT Token
 */
const generateToken = (user) => {
  try {
    return jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role
      },
      config.jwtSecret,
      { expiresIn: config.jwtExpire }
    );
  } catch (error) {
    console.error('JWT generation error:', error);
    throw new Error('Token generation failed');
  }
};

/**
 * User Registration
 */
exports.register = async (req, res) => {
  try {
    const { name, email, password, role, course, department, year, semester } = req.body;
    
    console.log('Registration request:', { name, email, role, course, department, year, semester });
    
    // Validation
    if (!name || !email || !password) {
      return res.status(400).json(
        errorResponse('Name, email, and password are required')
      );
    }
    
    if (!['student', 'admin'].includes(role)) {
      return res.status(400).json(
        errorResponse('Role must be either student or admin')
      );
    }
    
    // Check if user already exists
    const existingUser = await dataAccess.findUserByEmail(email);
    if (existingUser) {
      return res.status(400).json(
        errorResponse('User with this email already exists')
      );
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Create user
    const newUser = await dataAccess.createUser({
      name,
      email,
      password: hashedPassword,
      role: role || 'student',
      course,
      department,
      year,
      semester
    });
    
       console.log('User created:', { id: newUser.id, name, email, role });

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * User Login
 */
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    console.log('Login request:', { email });
    
    if (!email || !password) {
      return res.status(400).json(
        errorResponse('Email and password are required')
      );
    }
    
    // Find user
    const user = await dataAccess.findUserByEmail(email);
    if (!user) {
      console.log('User not found for email:', email);
      return res.status(401).json(
        errorResponse('Invalid credentials')
      );
    }
    
    
    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      console.log('Password mismatch for user:', email);
      return res.status(401).json(
        errorResponse('Invalid credentials')
      );
    }
    
    // Generate token
    const token = generateToken(user);
    
    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        course: user.course,
        department: user.department,
        year: user.year,
        semester: user.semester
      }
    });
  }  catch (error) {
    console.error('Login error:', error);
    res.status(500).json(
      errorResponse('Internal server error', error.message)
    );
  }
};

/**
 * Get User Profile
 */
exports.getProfile = async (req, res) => {
  try {
    const user = await dataAccess.findUserById(req.user.userId);
    
    if (!user) {
      return res.status(404).json(
        errorResponse('User not found')
      );
    }
    
    // Remove password from response
    const { password, ...userWithoutPassword } = user;
    
    res.status(200).json(
      successResponse('Profile retrieved', userWithoutPassword)
    );
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json(
      errorResponse('Internal server error', error.message)
    );
  }
};

/**
 * Update User Profile
 */
exports.updateProfile = async (req, res) => {
  try {
    const { name, phone, bio, course, department, year, semester } = req.body;
    const userId = req.user.userId;
    
    const updateData = {};
    if (name) updateData.name = name;
    if (phone) updateData.phone = phone;
    if (bio) updateData.bio = bio;
    if (course) updateData.course = course;
    if (department) updateData.department = department;
    if (year) updateData.year = year;
    if (semester) updateData.semester = semester;
    
    const updatedUser = await dataAccess.updateUser(userId, updateData);
    
    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: updatedUser
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};