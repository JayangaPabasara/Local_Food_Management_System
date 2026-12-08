
import mongoose from "mongoose";

export const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MongoDB_URL);
        console.log("DB Connected");
    } catch (error) {
        console.error("MongoDB connection failed:", error);
        throw error;
    }
};
