import pool from "../config/db.js";

export async function createResourcesTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS resources (
      id SERIAL PRIMARY KEY,
      title VARCHAR(150) NOT NULL,
      description TEXT NOT NULL,
      category VARCHAR(50) NOT NULL DEFAULT 'Notes',
      type VARCHAR(20) NOT NULL DEFAULT 'PDF',
      file_path TEXT,
      link TEXT NOT NULL DEFAULT '',
      created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      author_name VARCHAR(100) NOT NULL DEFAULT 'Campus Student',
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

export async function seedDefaultResources() {
  const countResult = await pool.query(
    "SELECT COUNT(*)::int AS count FROM resources"
  );
  if (countResult.rows[0].count > 0) return;

  await pool.query(
    `INSERT INTO resources (title, description, category, type, link, author_name)
     VALUES
       (
         'Database ER Diagram',
         'Clear ER diagrams with examples for relational schema design.',
         'Notes',
         'PDF',
         '',
         'Anish Thapa'
       ),
       (
         'Java OOP Notes',
         'Classes, inheritance, polymorphism, and interfaces study guide.',
         'Study Material',
         'PDF',
         '',
         'Priya Sharma'
       ),
       (
         'React Basics',
         'Components, props, hooks, and state management walkthrough.',
         'Tutorials',
         'PDF',
         '',
         'Rohan Gurung'
       ),
       (
         'Web Development Roadmap',
         'What to learn and in which order for full-stack web projects.',
         'Links',
         'Link',
         'https://roadmap.sh/full-stack',
         'Anish Thapa'
       ),
       (
         'Mini Project Ideas',
         '20 practical project ideas for BCA and BSc CSIT students.',
         'Projects',
         'PDF',
         '',
         'Biplav Karki'
       )`
  );
}

const RESOURCE_SELECT = `
  SELECT
    r.id,
    r.title,
    r.description,
    r.category,
    r.type,
    (r.file_path IS NOT NULL) AS has_file,
    r.link,
    r.created_by,
    COALESCE(u.name, r.author_name) AS author,
    r.created_at
  FROM resources r
  LEFT JOIN users u ON r.created_by = u.id
`;

export async function findAllResources({ category = "", search = "" } = {}) {
  const conditions = [];
  const params = [];

  if (category && category !== "All") {
    params.push(category);
    conditions.push(`r.category = $${params.length}`);
  }

  if (search.trim()) {
    params.push(`%${search.trim()}%`);
    conditions.push(
      `(r.title ILIKE $${params.length} OR r.description ILIKE $${params.length} OR COALESCE(u.name, r.author_name) ILIKE $${params.length})`
    );
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const result = await pool.query(
    `${RESOURCE_SELECT} ${where} ORDER BY r.id DESC`,
    params
  );
  return result.rows;
}

export async function findResourceById(id) {
  const result = await pool.query("SELECT * FROM resources WHERE id = $1", [
    id,
  ]);
  return result.rows[0];
}

export async function createResource({
  title,
  description,
  category,
  type,
  filePath,
  link,
  createdBy,
  authorName,
}) {
  const inserted = await pool.query(
    `INSERT INTO resources (title, description, category, type, file_path, link, created_by, author_name)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING id`,
    [title, description, category, type, filePath, link, createdBy, authorName]
  );

  const result = await pool.query(`${RESOURCE_SELECT} WHERE r.id = $1`, [
    inserted.rows[0].id,
  ]);
  return result.rows[0];
}

export async function updateResourceById(
  id,
  { title, description, category, type, filePath, link }
) {
  await pool.query(
    `UPDATE resources
     SET title = $1,
         description = $2,
         category = $3,
         type = $4,
         file_path = $5,
         link = $6
     WHERE id = $7`,
    [title, description, category, type, filePath, link, id]
  );

  const result = await pool.query(`${RESOURCE_SELECT} WHERE r.id = $1`, [id]);
  return result.rows[0];
}

export async function deleteResourceById(id) {
  const result = await pool.query(
    "DELETE FROM resources WHERE id = $1 RETURNING *",
    [id]
  );
  return result.rows[0];
}
