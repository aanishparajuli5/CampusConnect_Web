import pool from "../config/db.js";

export async function createEventsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS events (
      id SERIAL PRIMARY KEY,
      title VARCHAR(150) NOT NULL,
      description TEXT NOT NULL,
      category VARCHAR(50) NOT NULL DEFAULT 'Academic',
      location VARCHAR(120) NOT NULL,
      event_date TIMESTAMP NOT NULL,
      capacity INTEGER NOT NULL DEFAULT 50 CHECK (capacity > 0),
      created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

export async function seedDefaultEvents() {
  const countResult = await pool.query("SELECT COUNT(*)::int AS count FROM events");
  if (countResult.rows[0].count > 0) return;

  await pool.query(
    `INSERT INTO events (title, description, category, location, event_date, capacity)
     VALUES
       (
         'Full-Stack React & Node Workshop',
         'Hands-on peer workshop covering REST APIs, authentication, and PostgreSQL schema design for semester projects.',
         'Workshop',
         'Innovation Lab 204',
         NOW() + INTERVAL '5 days',
         45
       ),
       (
         'AI & Machine Learning Study Circle',
         'Weekly student discussion on supervised learning, model evaluation, and sharing verified study notes.',
         'Academic',
         'Library Seminar Room B',
         NOW() + INTERVAL '8 days',
         30
       ),
       (
         'Campus Tech Founders Meetup',
         'Open networking session for students across Computing and Design to pitch project ideas and form teams.',
         'Networking',
         'Main Auditorium Hall',
         NOW() + INTERVAL '12 days',
         120
       )`
  );
}

const EVENT_SELECT = `
  SELECT
    e.id,
    e.title,
    e.description,
    e.category,
    e.location,
    e.event_date,
    e.capacity,
    e.created_by,
    e.created_at,
    e.updated_at,
    u.name AS creator_name,
    u.role AS creator_role
  FROM events e
  LEFT JOIN users u ON e.created_by = u.id
`;

export async function findAllEvents({ search = "", category = "" } = {}) {
  const conditions = [];
  const params = [];

  if (category && category !== "All") {
    params.push(category);
    conditions.push(`e.category = $${params.length}`);
  }

  if (search.trim()) {
    params.push(`%${search.trim()}%`);
    conditions.push(
      `(e.title ILIKE $${params.length} OR e.description ILIKE $${params.length} OR e.location ILIKE $${params.length})`
    );
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const result = await pool.query(
    `${EVENT_SELECT} ${whereClause} ORDER BY e.event_date ASC, e.id DESC`,
    params
  );
  return result.rows;
}

export async function findEventById(id) {
  const result = await pool.query(`${EVENT_SELECT} WHERE e.id = $1`, [id]);
  return result.rows[0];
}

export async function createEvent({
  title,
  description,
  category,
  location,
  eventDate,
  capacity,
  createdBy,
}) {
  const result = await pool.query(
    `INSERT INTO events (title, description, category, location, event_date, capacity, created_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id`,
    [title, description, category, location, eventDate, capacity, createdBy]
  );
  return findEventById(result.rows[0].id);
}

export async function updateEvent(
  id,
  { title, description, category, location, eventDate, capacity }
) {
  const result = await pool.query(
    `UPDATE events
     SET title = $1,
         description = $2,
         category = $3,
         location = $4,
         event_date = $5,
         capacity = $6,
         updated_at = NOW()
     WHERE id = $7
     RETURNING id`,
    [title, description, category, location, eventDate, capacity, id]
  );
  if (!result.rows[0]) return null;
  return findEventById(result.rows[0].id);
}

export async function deleteEvent(id) {
  const result = await pool.query(
    `DELETE FROM events WHERE id = $1 RETURNING id, title`,
    [id]
  );
  return result.rows[0];
}
