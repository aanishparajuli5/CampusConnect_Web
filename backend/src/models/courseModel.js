import pool from "../config/db.js";

export async function createCourseTables() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS courses (
      id SERIAL PRIMARY KEY,
      code VARCHAR(20) UNIQUE NOT NULL,
      title VARCHAR(150) NOT NULL,
      credits INTEGER NOT NULL CHECK (credits BETWEEN 1 AND 6),
      material_path TEXT,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS enrollments (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      UNIQUE (user_id, course_id)
    )
  `);
}

export async function seedCourses() {
  const result = await pool.query("SELECT COUNT(*)::int AS count FROM courses");
  if (result.rows[0].count === 0) {
    await pool.query(
      `INSERT INTO courses (code, title, credits)
       VALUES ($1, $2, $3), ($4, $5, $6), ($7, $8, $9)`,
      [
        "CS101",
        "Introduction to Computing",
        3,
        "NW201",
        "Computer Networks",
        4,
        "SEC301",
        "Cyber Security Basics",
        3,
      ]
    );
  }
}

export async function findAll(userId) {
  const result = await pool.query(
    `SELECT c.id, c.code, c.title, c.credits, c.created_at,
       (c.material_path IS NOT NULL) AS has_material,
       COUNT(e.id)::int AS enrolled_count,
       COALESCE(BOOL_OR(e.user_id = $1), false) AS enrolled
     FROM courses c
     LEFT JOIN enrollments e ON e.course_id = c.id
     GROUP BY c.id
     ORDER BY c.id`,
    [userId]
  );
  return result.rows;
}

export async function findById(id) {
  const result = await pool.query("SELECT * FROM courses WHERE id = $1", [id]);
  return result.rows[0];
}

export async function create(code, title, credits) {
  const result = await pool.query(
    "INSERT INTO courses (code, title, credits) VALUES ($1, $2, $3) RETURNING *",
    [code, title, credits]
  );
  return result.rows[0];
}

export async function update(id, code, title, credits) {
  const result = await pool.query(
    `UPDATE courses SET code = $1, title = $2, credits = $3
     WHERE id = $4 RETURNING *`,
    [code, title, credits, id]
  );
  return result.rows[0];
}

export async function remove(id) {
  const result = await pool.query(
    "DELETE FROM courses WHERE id = $1 RETURNING *",
    [id]
  );
  return result.rows[0];
}

export async function setMaterial(id, materialPath) {
  const result = await pool.query(
    "UPDATE courses SET material_path = $1 WHERE id = $2 RETURNING *",
    [materialPath, id]
  );
  return result.rows[0];
}

export async function enroll(userId, courseId) {
  const result = await pool.query(
    "INSERT INTO enrollments (user_id, course_id) VALUES ($1, $2) RETURNING *",
    [userId, courseId]
  );
  return result.rows[0];
}

export async function unenroll(userId, courseId) {
  const result = await pool.query(
    "DELETE FROM enrollments WHERE user_id = $1 AND course_id = $2 RETURNING *",
    [userId, courseId]
  );
  return result.rows[0];
}

export async function isEnrolled(userId, courseId) {
  const result = await pool.query(
    "SELECT 1 FROM enrollments WHERE user_id = $1 AND course_id = $2",
    [userId, courseId]
  );
  return result.rowCount > 0;
}

export async function listEnrolledUsers(courseId) {
  const result = await pool.query(
    `SELECT u.id, u.name, u.email, u.avatar_path, e.created_at AS enrolled_at
     FROM enrollments e
     JOIN users u ON u.id = e.user_id
     WHERE e.course_id = $1
     ORDER BY e.created_at`,
    [courseId]
  );
  return result.rows;
}
