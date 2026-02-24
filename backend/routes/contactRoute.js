
import express from 'express';
const router = express.Router();
import { submitContact, getAllContacts } from '../controllers/contactController.js';

// Submit contact form - public route
router.post('/submit', submitContact);

// Get all contacts - admin only (can add auth middleware later)
router.get('/all', getAllContacts);

export default router;

