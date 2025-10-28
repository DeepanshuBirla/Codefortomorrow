const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const nodemailer = require('nodemailer');   

const createTransporter = () => {
  return nodemailer.createTransport({ 
    service: 'Gmail',
    auth: {
      user: process.env.Email_USER,
      pass: process.env.Email_PASS,
    },
  });
} ;

exports.signup= async (req, res) => {
  try {
    const { firstName, lastName, email, password } = req.body;
    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    } 
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: 'User already exists' });
    }     
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({
      firstName,lastName,email,
      password: hashedPassword,
    });
    await user.save();
    res.status(201).json({ message: 'User registered successfully' });
  }
  catch (error) {
    res.status(500).json({ message: 'Server error' });
  }       
};
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body; 
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }   
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }     
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    } 
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
    res.json({ token });
  }
  
  catch (error) {
    res.status(500).json({ message: 'Server error' });
  }     
};    
exports.requestPasswordReset = async (req, res) => {
  try {
    const { email } = req.body; 
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'User not found' });
    }     
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '15m' });
    res.json({ token, user: user._id, email: user.email, firstName: user.firstName, lastName: user.lastName });
  }
  catch (error) {
    res.status(500).json({ message: 'Server error' });
  } 
};
exports.resetPassword = async (req, res) => {
  try { 
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
      if(!password) return res.status(400).json({ message: 'New password is required' });
    
      let decoded;
      try {
        decoded = jwt.verify(token, process.env.JWT_SECRET);      
      } catch (err) {
        return res.status(400).json({ message: 'Invalid or expired token' });
      } 
      const user = await User.findById(decoded.userId);
      if (!user) {
        return res.status(400).json({ message: 'User not found' });
      } 
      const hashedPassword = await bcrypt.hash(newPassword, 10);
      user.password = hashedPassword;
      await user.save();
      res.json({ message: 'Password reset successful' });
    } 
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  } 
  };


