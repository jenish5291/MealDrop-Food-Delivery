import userModel from "../models/userModel.js";
import jwt from 'jsonwebtoken'
import validator from 'validator'
import multer from 'multer'
import path from 'path'

//login user
const loginUser = async (req,res) =>{
    const {email, password} = req.body;
    try {
        const user = await userModel.findOne({email});

        if(!user){
           return res.json({success:false, message:'User does not exist'}) 
        }

        // Direct password comparison (plain text)
        const isMatch = password === user.password

        if(!isMatch){
            return res.json({success:false, message:'Invalid credentials'})
        }

        const token = createToken(user._id);
        res.json({success:true, token})
    } catch (error) {
        console.error('Login error:', error)
        res.json({success:false, message:'Login failed: ' + error.message})
    }
}

const createToken = (id) =>{
    if (!process.env.JWT_SECRET) {
        throw new Error('JWT_SECRET is not defined in environment variables');
    }
    return jwt.sign({id}, process.env.JWT_SECRET);
}

// Refresh token - issues a new token for valid existing token
const refreshToken = async (req, res) => {
    const { token } = req.headers;
    
    try {
        if (!token) {
            return res.json({ success: false, message: 'No token provided' });
        }
        
        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET not configured on server');
        }
        
        // Verify the current token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Check if user still exists
        const user = await userModel.findById(decoded.id);
        if (!user) {
            return res.json({ success: false, message: 'User not found' });
        }
        
        // Issue a new token
        const newToken = createToken(user._id);
        
        res.json({ 
            success: true, 
            token: newToken,
            message: 'Token refreshed successfully'
        });
        
    } catch (error) {
        console.error('Token refresh error:', error.message);
        
        // Handle specific JWT errors
        if (error.name === 'TokenExpiredError') {
            return res.json({ success: false, message: 'Token expired, please login again' });
        }
        if (error.name === 'JsonWebTokenError') {
            return res.json({ success: false, message: 'Invalid token' });
        }
        
        res.json({ success: false, message: 'Token refresh failed: ' + error.message });
    }
}

//register user
const registerUser = async (req, res) => {
    const {name, password, email} = req.body;
    
    // Validate required fields
    if (!name || !email || !password) {
        return res.json({success: false, message: 'All fields are required (name, email, password)'});
    }
    
    try {
        // Check if JWT_SECRET is available first
        if (!process.env.JWT_SECRET) {
            console.error('JWT_SECRET not found in environment variables');
            return res.json({success: false, message: 'Server configuration error: JWT_SECRET missing'});
        }
        
        // Check if user already exists
        const exists = await userModel.findOne({email});
        if(exists){
            return res.json({success:false, message:'User already exists with this email'})
        }

        // Validating email format and strong password
        if(!validator.isEmail(email)){
            return res.json({success:false, message:'Please enter a valid email'})
        }

        if(password.length<8){
            return res.json({success:false, message:'Password must be at least 8 characters long'})
        }

        // Store password in plain text (no hashing)
        const newUser = new userModel({
            name: name,
            email: email,
            password: password
        });

        // Save user first
        const savedUser = await newUser.save();
        console.log('User created successfully:', savedUser._id);
        
        // Now create token
        const token = createToken(savedUser._id);
        console.log('Token created successfully');
        
        res.json({success:true, token, message: 'Account created successfully'});

    } catch (error) {
        console.error('Registration error:', error);
        res.json({success:false, message:'Registration failed: ' + error.message});
    }
}

// Get user profile
const getUserProfile = async (req, res) => {
    const { token } = req.headers;
    
    try {
        if (!token) {
            return res.json({ success: false, message: 'No token provided' });
        }
        
        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET not configured on server');
        }
        
        // Verify the token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Get user from database (exclude password)
        const user = await userModel.findById(decoded.id).select('-password');
        
        if (!user) {
            return res.json({ success: false, message: 'User not found' });
        }
        
        res.json({ 
            success: true, 
            user: {
                name: user.name,
                email: user.email,
                image: user.image || '',
                age: user.age || null,
                dob: user.dob || '',
                foodInterests: user.foodInterests || []
            }
        });
        
    } catch (error) {
        console.error('Get profile error:', error.message);
        
        if (error.name === 'TokenExpiredError') {
            return res.json({ success: false, message: 'Token expired, please login again' });
        }
        if (error.name === 'JsonWebTokenError') {
            return res.json({ success: false, message: 'Invalid token' });
        }
        
        res.json({ success: false, message: 'Failed to get profile: ' + error.message });
    }
}

// Update user profile
const updateUserProfile = async (req, res) => {
    const { token } = req.headers;
    const { name, email, image, age, dob, foodInterests } = req.body;
    
    try {
        if (!token) {
            return res.json({ success: false, message: 'No token provided' });
        }
        
        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET not configured on server');
        }
        
        // Verify the token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Build update object
        const updateData = {};
        if (name) updateData.name = name;
        if (email) updateData.email = email;
        if (image !== undefined) updateData.image = image;
        if (age !== undefined) updateData.age = age;
        if (dob !== undefined) updateData.dob = dob;
        if (foodInterests !== undefined) updateData.foodInterests = foodInterests;
        
        // Update user in database
        const user = await userModel.findByIdAndUpdate(
            decoded.id, 
            updateData, 
            { new: true }
        ).select('-password');
        
        if (!user) {
            return res.json({ success: false, message: 'User not found' });
        }
        
        res.json({ 
            success: true, 
            message: 'Profile updated successfully',
            user: {
                name: user.name,
                email: user.email,
                image: user.image || '',
                age: user.age || null,
                dob: user.dob || '',
                foodInterests: user.foodInterests || []
            }
        });
        
    } catch (error) {
        console.error('Update profile error:', error.message);
        
        if (error.name === 'TokenExpiredError') {
            return res.json({ success: false, message: 'Token expired, please login again' });
        }
        if (error.name === 'JsonWebTokenError') {
            return res.json({ success: false, message: 'Invalid token' });
        }
        
        res.json({ success: false, message: 'Failed to update profile: ' + error.message });
    }
}

// Upload user profile image
const uploadProfileImage = async (req, res) => {
    const { token } = req.headers;
    
    try {
        if (!token) {
            return res.json({ success: false, message: 'No token provided' });
        }
        
        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET not configured on server');
        }
        
        // Verify the token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Check if file was uploaded
        if (!req.file) {
            return res.json({ success: false, message: 'No file uploaded' });
        }
        
        // Get the file path
        const imagePath = req.file.filename;
        const imageUrl = `http://localhost:4000/images/${imagePath}`;
        
        // Update user in database with the new image
        const user = await userModel.findByIdAndUpdate(
            decoded.id, 
            { image: imageUrl }, 
            { new: true }
        ).select('-password');
        
        if (!user) {
            return res.json({ success: false, message: 'User not found' });
        }
        
        res.json({ 
            success: true, 
            message: 'Profile image uploaded successfully',
            imageUrl: imageUrl,
            user: {
                name: user.name,
                email: user.email,
                image: user.image || ''
            }
        });
        
    } catch (error) {
        console.error('Upload profile image error:', error.message);
        
        if (error.name === 'TokenExpiredError') {
            return res.json({ success: false, message: 'Token expired, please login again' });
        }
        if (error.name === 'JsonWebTokenError') {
            return res.json({ success: false, message: 'Invalid token' });
        }
        
        res.json({ success: false, message: 'Failed to upload profile image: ' + error.message });
    }
}

// Save delivery address for a user
const saveAddress = async (req, res) => {
    const { token } = req.headers;
    const { address } = req.body;
    
    try {
        if (!token) {
            return res.json({ success: false, message: 'No token provided' });
        }
        
        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET not configured on server');
        }
        
        if (!address) {
            return res.json({ success: false, message: 'Address is required' });
        }
        
        // Verify the token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Get current user
        const user = await userModel.findById(decoded.id);
        if (!user) {
            return res.json({ success: false, message: 'User not found' });
        }
        
        // Initialize savedAddresses if not exists
        const savedAddresses = user.savedAddresses || [];
        
        // Add new address with ID and timestamp
        const newAddress = {
            id: Date.now().toString(),
            ...address,
            createdAt: new Date()
        };
        
        savedAddresses.unshift(newAddress);
        
        // Update user with saved addresses
        await userModel.findByIdAndUpdate(
            decoded.id, 
            { savedAddresses: savedAddresses },
            { new: true }
        );
        
        res.json({ 
            success: true, 
            message: 'Address saved successfully',
            savedAddresses
        });
        
    } catch (error) {
        console.error('Save address error:', error.message);
        
        if (error.name === 'TokenExpiredError') {
            return res.json({ success: false, message: 'Token expired, please login again' });
        }
        if (error.name === 'JsonWebTokenError') {
            return res.json({ success: false, message: 'Invalid token' });
        }
        
        res.json({ success: false, message: 'Failed to save address: ' + error.message });
    }
}

// Get saved addresses for a user
const getAddresses = async (req, res) => {
    const { token } = req.headers;
    
    try {
        if (!token) {
            return res.json({ success: false, message: 'No token provided' });
        }
        
        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET not configured on server');
        }
        
        // Verify the token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Get current user
        const user = await userModel.findById(decoded.id);
        if (!user) {
            return res.json({ success: false, message: 'User not found' });
        }
        
        res.json({ 
            success: true, 
            savedAddresses: user.savedAddresses || []
        });
        
    } catch (error) {
        console.error('Get addresses error:', error.message);
        
        if (error.name === 'TokenExpiredError') {
            return res.json({ success: false, message: 'Token expired, please login again' });
        }
        if (error.name === 'JsonWebTokenError') {
            return res.json({ success: false, message: 'Invalid token' });
        }
        
        res.json({ success: false, message: 'Failed to get addresses: ' + error.message });
    }
}

// Delete a saved address
const deleteAddress = async (req, res) => {
    const { token } = req.headers;
    const { addressId } = req.body;
    
    try {
        if (!token) {
            return res.json({ success: false, message: 'No token provided' });
        }
        
        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET not configured on server');
        }
        
        if (!addressId) {
            return res.json({ success: false, message: 'Address ID is required' });
        }
        
        // Verify the token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Get current user
        const user = await userModel.findById(decoded.id);
        if (!user) {
            return res.json({ success: false, message: 'User not found' });
        }
        
// Filter out the address to delete
        const savedAddresses = (user.savedAddresses || []).filter(
            (addr) => addr.id !== addressId
        );
        
        // Update user with saved addresses
        await userModel.findByIdAndUpdate(
            decoded.id, 
            { savedAddresses: savedAddresses },
            { new: true }
        );
        
        res.json({ 
            success: true, 
            message: 'Address deleted successfully',
            savedAddresses
        });
        
    } catch (error) {
        console.error('Delete address error:', error.message);
        
        if (error.name === 'TokenExpiredError') {
            return res.json({ success: false, message: 'Token expired, please login again' });
        }
        if (error.name === 'JsonWebTokenError') {
            return res.json({ success: false, message: 'Invalid token' });
        }
        
        res.json({ success: false, message: 'Failed to delete address: ' + error.message });
    }
}

export {loginUser, registerUser, refreshToken, getUserProfile, updateUserProfile, uploadProfileImage, saveAddress, getAddresses, deleteAddress}
