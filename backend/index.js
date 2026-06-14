import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/connectDB.js";
import router from "./routes/authRoutes.js";
import songRouter from "./routes/songRoutes.js";

dotenv.config();
const PORT = process.env.PORT || 5001;

const app = express();
app.use(express.json());

connectDB();

app.use(cors({
    origin: "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
}));

app.use("/api/songs",songRouter);
app.use("/api/auth",router);

app.listen(PORT, () => console.log(`Server is running on Port ${PORT}`));