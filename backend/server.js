import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import { connectDB } from './config/db.js'
import foodRouter from './routes/foodRoute.js'
import userRouter from './routes/userRoute.js';
import 'dotenv/config';
import cartRouter from './routes/cartRoute.js';
import orderRouter from './routes/orderRoute.js';
import favouriteRouter from './routes/favouriteRoute.js';
import contactRouter from './routes/contactRoute.js';

//app config
const app = express()
const port = 4000

// middleware
app.use(express.json())
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}))

//db connection
connectDB();

// MongoDB connection event handlers
mongoose.connection.on('connected', () => {
    console.log('MongoDB connected successfully');
});

mongoose.connection.on('error', (err) => {
    console.error('MongoDB connection error:', err);
});

mongoose.connection.on('disconnected', () => {
    console.log('MongoDB disconnected. Attempting to reconnect...');
    setTimeout(() => {
        connectDB();
    }, 10000);
});

// api endpoints
app.use("/api/food",foodRouter)
app.use("/images",express.static('uploads'))
app.use('/api/user', userRouter)
app.use('/api/cart', cartRouter)
app.use('/api/order', orderRouter)
app.use('/api/favourite', favouriteRouter)
app.use('/api/contact', contactRouter)

// Admin Login API
app.post("/api/admin/login", (req, res) => {
  const { email, password } = req.body;
  
  // Admin credentials
  const adminEmail = "admin@gmail.com";
  const adminPassword = "admin123";
  
  if (email === adminEmail && password === adminPassword) {
    // Return success with admin info (without password)
    res.json({
      success: true,
      message: "Login successful",
      admin: {
        email: adminEmail,
        name: "Admin"
      }
    });
  } else {
    res.json({
      success: false,
      message: "Invalid credentials"
    });
  }
})

app.get("/",(req,res)=>{
        res.send("API working")
})

app.listen(port,()=>{
        console.log(`Server started on http://localhost:${port}`)
})

//mongodb+srv://dulanjalisenarathna93:E2JUb0zfaT2FVp8D@cluster0.exkxkun.mongodb.net/?

