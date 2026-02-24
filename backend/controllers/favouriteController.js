import jwt from 'jsonwebtoken';
import userModel from "../models/userModel.js";

// Helper function to decode token and get user ID
const decodeToken = (token) => {
    try {
        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET not configured');
        }
        return jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        console.error('Token decode error:', error.message);
        return null;
    }
};

// Add item to favourite
const addToFavourite = async (req, res) => {
    try {
        const { itemId } = req.body;
        const token = req.headers.token;

        if (!itemId) {
            return res.json({ success: false, message: 'Item ID is required' });
        }

        if (!token) {
            return res.json({ success: false, message: 'No token provided' });
        }

        // Decode the JWT token to get user ID
        const decoded = decodeToken(token);
        if (!decoded || !decoded.id) {
            return res.json({ success: false, message: 'Invalid token' });
        }

        const userId = decoded.id;
        const userData = await userModel.findById(userId);
        if (!userData) {
            return res.json({ success: false, message: 'User not found' });
        }

        // Get current favourite data
        let favouriteData = userData.favouriteData || {};

        // Add item to favourite (set to 1 if not already there)
        if (!favouriteData[itemId]) {
            favouriteData[itemId] = 1;
        } else {
            return res.json({ success: false, message: 'Item already in favourites' });
        }

        // Update user's favourite data
        await userModel.findByIdAndUpdate(userId, { favouriteData });

        res.json({ success: true, message: 'Item added to favourites' });
    } catch (error) {
        console.error('Add to favourite error:', error);
        res.json({ success: false, message: 'Failed to add to favourites: ' + error.message });
    }
};

// Remove item from favourite
const removeFromFavourite = async (req, res) => {
    try {
        const { itemId } = req.body;
        const token = req.headers.token;

        if (!itemId) {
            return res.json({ success: false, message: 'Item ID is required' });
        }

        if (!token) {
            return res.json({ success: false, message: 'No token provided' });
        }

        // Decode the JWT token to get user ID
        const decoded = decodeToken(token);
        if (!decoded || !decoded.id) {
            return res.json({ success: false, message: 'Invalid token' });
        }

        const userId = decoded.id;
        const userData = await userModel.findById(userId);
        if (!userData) {
            return res.json({ success: false, message: 'User not found' });
        }

        // Get current favourite data
        let favouriteData = userData.favouriteData || {};

        // Remove item from favourite
        if (favouriteData[itemId]) {
            delete favouriteData[itemId];
        } else {
            return res.json({ success: false, message: 'Item not in favourites' });
        }

        // Update user's favourite data
        await userModel.findByIdAndUpdate(userId, { favouriteData });

        res.json({ success: true, message: 'Item removed from favourites' });
    } catch (error) {
        console.error('Remove from favourite error:', error);
        res.json({ success: false, message: 'Failed to remove from favourites: ' + error.message });
    }
};

// Get user's favourite items
const getFavourites = async (req, res) => {
    try {
        const token = req.headers.token;

        if (!token) {
            return res.json({ success: false, message: 'No token provided' });
        }

        // Decode the JWT token to get user ID
        const decoded = decodeToken(token);
        if (!decoded || !decoded.id) {
            return res.json({ success: false, message: 'Invalid token' });
        }

        const userId = decoded.id;
        const userData = await userModel.findById(userId);
        if (!userData) {
            return res.json({ success: false, message: 'User not found' });
        }

        // Get favourite data
        const favouriteData = userData.favouriteData || {};

        // Return favourite data
        res.json({ success: true, favouriteData });
    } catch (error) {
        console.error('Get favourites error:', error);
        res.json({ success: false, message: 'Failed to get favourites: ' + error.message });
    }
};

export { addToFavourite, removeFromFavourite, getFavourites };

