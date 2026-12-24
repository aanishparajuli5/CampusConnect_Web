import bcrypt from "bcryptjs";
import pool from "../config/db.js";

const DEMO_USERS = [
  {
    name: "Campus Admin",
    email: "admin@campusconnect.edu",
    password: "Password123!",
    role: "admin",
    studentId: "ADM-001",
    course: "Administration",
    year: "4",
    bio: "CampusConnect platform administrator managing campus events and user roles.",
    interests: ["Coding", "Technology", "Reading"],
    skills: ["Management", "Node.js", "PostgreSQL"],
  },
  {
    name: "Aayusha Adhikari",
    email: "student@campusconnect.edu",
    password: "Password123!",
    role: "student",
    studentId: "STU-102",
    course: "BCA",
    year: "2",
    bio: "Computing student interested in full-stack web apps, design, and campus hackathons.",
    interests: ["Coding", "Football", "Gaming", "Design"],
    skills: ["React", "Figma", "JavaScript"],
  },
];

export async function createUsersTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role VARCHAR(20) NOT NULL DEFAULT 'student'
        CHECK (role IN ('admin', 'student')),
      student_id VARCHAR(50) NOT NULL DEFAULT '',
      course VARCHAR(100) NOT NULL DEFAULT '',
      year VARCHAR(20) NOT NULL DEFAULT '1',
      bio TEXT NOT NULL DEFAULT '',
      interests TEXT[] NOT NULL DEFAULT '{}',
      skills TEXT[] NOT NULL DEFAULT '{}',
      avatar_path TEXT,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS student_id VARCHAR(50) NOT NULL DEFAULT ''`);
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS course VARCHAR(100) NOT NULL DEFAULT ''`);
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS year VARCHAR(20) NOT NULL DEFAULT '1'`);
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS bio TEXT NOT NULL DEFAULT ''`);
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS interests TEXT[] NOT NULL DEFAULT '{}'`);
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS skills TEXT[] NOT NULL DEFAULT '{}'`);
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_path TEXT`);

  await pool.query(`UPDATE users SET role = 'student' WHERE role NOT IN ('admin', 'student')`);
  await pool.query(`ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check`);
  await pool.query(
    `ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('admin', 'student'))`
  );
}

export async function seedDefaultUsers() {
  await pool.query(`DELETE FROM users WHERE email = 'teacher@campusconnect.edu'`);
  for (const demo of DEMO_USERS) {
    const passwordHash = await bcrypt.hash(demo.password, 10);
    await pool.query(
      `INSERT INTO users (name, email, password_hash, role, student_id, course, year, bio, interests, skills)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       ON CONFLICT (email) DO UPDATE SET
         student_id = CASE WHEN users.student_id = '' THEN EXCLUDED.student_id ELSE users.student_id END,
         course = CASE WHEN users.course = '' THEN EXCLUDED.course ELSE users.course END,
         bio = CASE WHEN users.bio = '' THEN EXCLUDED.bio ELSE users.bio END,
         interests = CASE WHEN cardinality(users.interests) = 0 THEN EXCLUDED.interests ELSE users.interests END,
         skills = CASE WHEN cardinality(users.skills) = 0 THEN EXCLUDED.skills ELSE users.skills END`,
      [
        demo.name,
        demo.email,
        passwordHash,
        demo.role,
        demo.studentId,
        demo.course,
        demo.year,
        demo.bio,
        demo.interests,
        demo.skills,
      ]
    );
  }
}

const PUBLIC_COLUMNS =
  "id, name, email, role, student_id, course, year, bio, interests, skills, avatar_path, created_at";

export async function findByEmail(email) {
  const result = await pool.query("SELECT * FROM users WHERE email = $1", [
    email,
  ]);
  return result.rows[0];
}

export async function findById(id) {
  const result = await pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = $1`,
    [id]
  );
  return result.rows[0];
}

export async function createUser({
  name,
  email,
  passwordHash,
  role = "student",
  studentId = "",
  course = "",
  year = "1",
  bio = "",
  interests = [],
  skills = [],
  avatarPath = null,
}) {
  const result = await pool.query(
    `INSERT INTO users (name, email, password_hash, role, student_id, course, year, bio, interests, skills, avatar_path)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
     RETURNING ${PUBLIC_COLUMNS}`,
    [
      name,
      email,
      passwordHash,
      role,
      studentId,
      course,
      year,
      bio,
      interests,
      skills,
      avatarPath,
    ]
  );
  return result.rows[0];
}

export async function updateUserProfile(
  id,
  { course = "", year = "1", bio = "", interests = [], skills = [], studentId }
) {
  const result = await pool.query(
    `UPDATE users
     SET course = $1,
         year = $2,
         bio = $3,
         interests = $4,
         skills = $5,
         student_id = COALESCE($6, student_id)
     WHERE id = $7
     RETURNING ${PUBLIC_COLUMNS}`,
    [course, year, bio, interests, skills, studentId ?? null, id]
  );
  return result.rows[0];
}

export async function findAllUsers() {
  const result = await pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM users ORDER BY id ASC`
  );
  return result.rows;
}

export async function updateUserRole(id, role) {
  const result = await pool.query(
    `UPDATE users
     SET role = $1
     WHERE id = $2
     RETURNING ${PUBLIC_COLUMNS}`,
    [role, id]
  );
  return result.rows[0];
}

export async function deleteUserById(id) {
  const result = await pool.query(
    `DELETE FROM users
     WHERE id = $1
     RETURNING ${PUBLIC_COLUMNS}`,
    [id]
  );
  return result.rows[0];
}

export async function setAvatar(id, avatarPath) {
  const result = await pool.query(
    `UPDATE users
     SET avatar_path = $1
     WHERE id = $2
     RETURNING ${PUBLIC_COLUMNS}`,
    [avatarPath, id]
  );
  return result.rows[0];
}
