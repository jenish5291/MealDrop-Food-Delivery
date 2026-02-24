import mongoose from "mongoose";

export const connectDB = async () =>{
try {
    await mongoose.connect(
        'mongodb+srv://jenishsachani1127_db_user:eTQaGqKLgi9lw2qO@cluster0.ejolyuz.mongodb.net/Food_delivery_mean?retryWrites=true&w=majority',
        {
            serverSelectionTimeoutMS: 30000,
            socketTimeoutMS: 45000,
            maxPoolSize: 10,
            retryWrites: true,
            directConnection: false,
            tls: true,
            tlsAllowInvalidCertificates: false,
        }
    ).then(()=>{
       console.log('DB connected') ;
    });
} catch (error) {
    console.error('MongoDB connection error:', error.message);
    // Don't exit, let the application handle connection retries
}
}
