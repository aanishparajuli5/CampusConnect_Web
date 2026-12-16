import "dotenv/config";
import pool from "../config/db.js";
import { initDb } from "../config/initDb.js";
import { seedDefaultUsers } from "../models/userModel.js";

async function seedUsers() {
  await initDb();
  await seedDefaultUsers();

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
