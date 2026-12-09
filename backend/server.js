import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import studentsRoutes from "./src/routes/studentRoute.js";
import authRoutes from "./src/routes/authRoutes.js";
import { initDb } from "./src/config/initDb.js";

const app = express();
const PORT = process.env.PORT || 8000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/students", studentsRoutes);

app.get("/", (req, res) => {
  res.send("CampusConnect backend says hello");
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Server is healthy",
  });
});

async function start() {
  try {
    await initDb();
    app.listen(PORT, () => {
      console.log(`Server running on ${PORT}`);
    });
  } catch (error) {
    console.error("Could not start the server", error.message);
  }
}

start();
