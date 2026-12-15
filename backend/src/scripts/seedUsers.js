import "dotenv/config";
import bcrypt from "bcryptjs";
import pool from "../config/db.js";
import { initDb } from "../config/initDb.js";

const DEMO_USERS = [
  {
    name: "Campus Admin",
    email: "admin@campusconnect.edu",
    password: "Password123!",
    role: "admin",
  },
  {
    name: "Prof. Aarav Sharma",
    email: "teacher@campusconnect.edu",
    password: "Password123!",
    role: "teacher",
  },
  {
    name: "Aayusha Adhikari",
    email: "student@campusconnect.edu",
    password: "Password123!",
    role: "student",
  },
];

async function seedUsers() {
  await initDb();

  for (const demo of DEMO_USERS) {
    const passwordHash = await bcrypt.hash(demo.password, 10);
    await pool.query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (email) DO NOTHING`,
      [demo.name, demo.email, passwordHash, demo.role]
    );
  }

  const result = await pool.query(
    "SELECT id, name, email, role, created_at FROM users ORDER BY id ASC"
  );
  console.table(result.rows);
}

seedUsers()
  .catch((error) => {
    console.error("Error seeding users:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
