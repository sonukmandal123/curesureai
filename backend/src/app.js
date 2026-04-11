import express from 'express';
import cors from 'cors';
// Import routes here later
import testRoute from "./routes/test.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import recordRoutes from "./routes/recordRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import shareRoutes from "./routes/shareRoutes.js";

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", testRoute);
app.use("/api/upload", uploadRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/records", recordRoutes);
app.use("/api/users", userRoutes);
app.use("/api/share", shareRoutes);  // Public - no auth

// Basic Health Check Route
app.get('/', (req, res) => {
  res.send('CureSure API is running...');
});

// Example route mount
// app.use('/api/auth', authRoutes);

export default app;
