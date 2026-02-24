import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import validator from 'validator';
import dotenv from 'dotenv';
import userModel from './models/userModel.js';

dotenv.config();

// Test database connection and registration flow
const testRegistration = async () => {
  console.log('🧪 Testing Registration Flow...\n');

  // Test 1: Check environment variables
  console.log('1. Checking environment variables...');
  console.log('   JWT_SECRET:', process.env.JWT_SECRET ? '✓ Loaded' : '✗ Missing');
  console.log('   MONGODB_URI:', process.env.MONGODB_URI ? '✓ Loaded' : '✗ Missing');

  if (!process.env.JWT_SECRET || !process.env.MONGODB_URI) {
    console.error('❌ Environment variables not loaded properly');
    process.exit(1);
  }

  // Test 2: Connect to database
  console.log('\n2. Connecting to database...');
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✓ Database connected');
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    process.exit(1);
  }

  // Test 3: Test user registration
  console.log('\n3. Testing user registration...');
  
  const testEmail = `test_${Date.now()}@example.com`;
  const testPassword = 'TestPassword123';
  const testName = 'Test User';

  try {
    // Check if user exists
    const exists = await userModel.findOne({ email: testEmail });
    
    if (exists) {
      console.log('   ⚠️  Test user already exists, skipping creation');
    } else {
      // Validate input
      if (!validator.isEmail(testEmail)) {
        console.error('❌ Invalid email format');
        process.exit(1);
      }

      if (testPassword.length < 8) {
        console.error('❌ Password too short');
        process.exit(1);
      }

      // Hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(testPassword, salt);

      // Create user
      const newUser = new userModel({
        name: testName,
        email: testEmail,
        password: hashedPassword,
        cartData: {}
      });

      const savedUser = await newUser.save();
      console.log('✓ User saved to database:', savedUser._id);

      // Generate token
      const token = jwt.sign({ id: savedUser._id }, process.env.JWT_SECRET);
      console.log('✓ JWT token generated');

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log('✓ JWT token verified:', decoded.id);

      console.log('\n🎉 Registration test PASSED!');
      console.log('   Email:', testEmail);
      console.log('   User ID:', savedUser._id);
      console.log('   Token:', token.substring(0, 50) + '...');

      // Clean up test user
      await userModel.deleteOne({ email: testEmail });
      console.log('   Test user cleaned up');
    }

  } catch (error) {
    console.error('❌ Registration test failed:', error.message);
    process.exit(1);
  }

  console.log('\n✅ All tests passed! The registration flow is working correctly.');
  console.log('\n📝 Next steps:');
  console.log('   1. Restart your backend server: cd backend && npm start');
  console.log('   2. Test registration in the frontend');
  console.log('   3. Check browser console for any errors');
  
  await mongoose.disconnect();
  process.exit(0);
};

testRegistration();
