
import express from 'express'
import {loginUser, registerUser, refreshToken, getUserProfile, updateUserProfile, uploadProfileImage, saveAddress, getAddresses, deleteAddress} from '../controllers/userController.js'
import userModel from '../models/userModel.js'
import multer from 'multer'
import authMiddleware from '../middleware/auth.js'

// Configure multer for image uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + '.' + file.originalname.split('.').pop());
    }
});

const upload = multer({ storage: storage });

const userRouter = express.Router();

userRouter.post('/register', registerUser)
userRouter.post('/login', loginUser)
userRouter.post('/refresh-token', refreshToken)
userRouter.get('/profile', authMiddleware, getUserProfile)
userRouter.post('/update-profile', authMiddleware, updateUserProfile)
userRouter.post('/upload-image', authMiddleware, upload.single('image'), uploadProfileImage)
userRouter.post('/save-address', authMiddleware, saveAddress)
userRouter.get('/addresses', authMiddleware, getAddresses)
userRouter.post('/delete-address', authMiddleware, deleteAddress)
userRouter.get('/count', async (req, res) => {
    try {
        const count = await userModel.countDocuments();
        res.json({ success: true, count });
    } catch (error) {
        console.error('Error getting user count:', error);
        res.json({ success: false, message: 'Error getting user count' });
    }
})

export default userRouter;

