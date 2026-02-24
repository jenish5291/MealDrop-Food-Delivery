import jwt from 'jsonwebtoken';
import userModel from './../models/userModel.js';

const authMiddleware = async (req, res, next) => {
    const { token } = req.headers;
    
    if (!token) {
        return res.json({ success: false, message: 'Not Authorized, please login again' });
    }

    try {
        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET not configured on server');
        }
        
        const token_decode = jwt.verify(token, process.env.JWT_SECRET);
        req.body.userId = token_decode.id;
        
        // Get user email and add to request body
        const user = await userModel.findById(token_decode.id);
        if (user) {
            req.body.userEmail = user.email;
        }
        
        next();
    } catch (error) {
        console.error('Auth middleware error:', error.message);
        if (error.message.includes('jwt expired')) {
            return res.json({ success: false, message: 'Session expired, please login again' });
        }
        res.json({ success: false, message: 'Token verification failed: ' + error.message });
    }
}

export default authMiddleware;
