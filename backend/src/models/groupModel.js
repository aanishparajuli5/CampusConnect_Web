import pool from "../config/db.js";

export async function createGroupTables() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS groups (
      id SERIAL PRIMARY KEY,
      name VARCHAR(120) NOT NULL,
      category VARCHAR(50) NOT NULL DEFAULT 'Coding',
      description TEXT NOT NULL,
      purpose TEXT NOT NULL DEFAULT '',
      topics TEXT[] NOT NULL DEFAULT '{}',
      created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS group_members (
      id SERIAL PRIMARY KEY,
      group_id INTEGER NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      role VARCHAR(30) NOT NULL DEFAULT 'Member',
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      UNIQUE (group_id, user_id)
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS group_discussions (
      id SERIAL PRIMARY KEY,
      group_id INTEGER NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      author_name VARCHAR(100) NOT NULL DEFAULT 'Campus Student',
      tag VARCHAR(40) NOT NULL DEFAULT 'Discussion',
      topic VARCHAR(80) NOT NULL DEFAULT 'General',
      title VARCHAR(180) NOT NULL,
      body TEXT NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS discussion_replies (
      id SERIAL PRIMARY KEY,
      discussion_id INTEGER NOT NULL REFERENCES group_discussions(id) ON DELETE CASCADE,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      author_name VARCHAR(100) NOT NULL DEFAULT 'Campus Student',
      body TEXT NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

const STARTER_GROUPS = [
  {
    name: "Full-Stack Web Builders",
    category: "Coding",
    description:
      "Weekly React, Express, and PostgreSQL study jams, API code reviews, and hackathon prep.",
    purpose:
      "Help BCA and BSc CSIT students move from classroom syntax to production-ready full-stack web projects through peer code reviews and shared architecture templates.",
    topics: ["React Hooks", "Express REST APIs", "PostgreSQL", "RBAC & Auth"],
    discussions: [
      {
        tag: "Question",
        topic: "PostgreSQL",
        title: "Best way to structure many-to-many group memberships in Postgres?",
        author: "Biplav Karki",
        body: "Should I use a composite primary key (user_id, group_id) on the join table or add a separate SERIAL id column?",
        reply: {
          author: "Nisha Tamang",
          body: "A composite/unique constraint on (group_id, user_id) prevents duplicate memberships automatically and keeps indexes fast.",
        },
      },
      {
        tag: "Knowledge Share",
        topic: "RBAC & Auth",
        title: "Checklist for httpOnly JWT cookies with Express 5 & CORS",
        author: "Rohan Gurung",
        body: "Remember to set credentials: 'include' on fetch, credentials: true in Express cors(), and clearCookie with matching sameSite options.",
      },
    ],
  },
  {
    name: "UI/UX & Design Guild",
    category: "Design",
    description:
      "Figma component critiques, design systems, and collaborative portfolio workshops.",
    purpose:
      "Pair student designers and frontend developers to practice accessible typography, responsive layouts, and reusable component libraries.",
    topics: ["Design Systems", "Figma Auto-Layout", "Accessibility", "Portfolio"],
    discussions: [
      {
        tag: "Discussion",
        topic: "Accessibility",
        title: "Contrast guidelines for purple-and-white dashboards",
        author: "Anish Thapa",
        body: "Keep muted body text at least #5D5C7E on white (#FFFFFF) and white text on #5948DC/#211F60 so WCAG AA contrast stays above 4.5:1.",
      },
    ],
  },
  {
    name: "AI & Data Science Circle",
    category: "Technology",
    description:
      "Hands-on Python notebooks, model evaluation discussions, and weekly dataset sprints.",
    purpose:
      "Explore practical machine learning, data cleaning, and statistical reasoning together through peer-led notebook walkthroughs.",
    topics: ["Python & Pandas", "Model Evaluation", "Supervised ML", "Kaggle"],
    discussions: [
      {
        tag: "Question",
        topic: "Model Evaluation",
        title: "When should we prefer F1-score over accuracy on imbalanced data?",
        author: "Sujan Adhikari",
        body: "We have a student dropout prediction dataset with 88% negative class. Accuracy looks high even when recall is low.",
        reply: {
          author: "Nisha Tamang",
          body: "Use Precision-Recall AUC and F1-score, and inspect the confusion matrix directly.",
        },
      },
    ],
  },
  {
    name: "Campus Photography & Media",
    category: "Photography",
    description:
      "Weekend photo walks, event coverage for campus clubs, and editing presets exchange.",
    purpose:
      "Document campus life, mentor beginners on manual exposure and framing, and collaborate on media coverage for student events.",
    topics: ["Composition", "Event Coverage", "Lightroom", "Storytelling"],
    discussions: [],
  },
  {
    name: "Campus Football & Fitness",
    category: "Football",
    description:
      "Inter-batch 7-a-side matches every Saturday morning and fitness accountability partners.",
    purpose:
      "Build healthy semester routines through organized weekend scrimmages, warm-up drills, and cross-department sportsmanship.",
    topics: ["7-a-Side", "Conditioning", "Match Schedule", "Inter-Batch"],
    discussions: [],
  },
  {
    name: "Founders & Business Club",
    category: "Reading",
    description:
      "Connecting BBA, BCA, and engineering students to pitch campus startups and share case studies.",
    purpose:
      "Bridge business strategy and software engineering so student teams can validate ideas, craft pitch decks, and launch campus tools.",
    topics: ["Product Strategy", "Pitch Decks", "Case Studies", "Team Matching"],
    discussions: [],
  },
];

export async function seedDefaultGroups() {
  const countRes = await pool.query("SELECT COUNT(*)::int AS count FROM groups");
  if (countRes.rows[0].count > 0) return;

  const studentRes = await pool.query(
    "SELECT id FROM users WHERE role = 'student' ORDER BY id ASC LIMIT 1"
  );
  const seedUserId = studentRes.rows[0]?.id ?? null;

  for (const item of STARTER_GROUPS) {
    const inserted = await pool.query(
      `INSERT INTO groups (name, category, description, purpose, topics, created_by)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id`,
      [
        item.name,
        item.category,
        item.description,
        item.purpose,
        item.topics,
        seedUserId,
      ]
    );
    const gid = inserted.rows[0].id;

    if (seedUserId && item.name === "Full-Stack Web Builders") {
      await pool.query(
        `INSERT INTO group_members (group_id, user_id, role)
         VALUES ($1, $2, 'Lead')
         ON CONFLICT (group_id, user_id) DO NOTHING`,
        [gid, seedUserId]
      );
    }

    for (const d of item.discussions) {
      const discRes = await pool.query(
        `INSERT INTO group_discussions (group_id, user_id, author_name, tag, topic, title, body)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING id`,
        [gid, seedUserId, d.author, d.tag, d.topic, d.title, d.body]
      );
      if (d.reply) {
        await pool.query(
          `INSERT INTO discussion_replies (discussion_id, user_id, author_name, body)
           VALUES ($1, $2, $3, $4)`,
          [discRes.rows[0].id, seedUserId, d.reply.author, d.reply.body]
        );
      }
    }
  }
}

export async function findAllGroups(userId, { search = "", category = "" } = {}) {
  const conditions = [];
  const params = [userId];

  if (category && category !== "All") {
    params.push(category);
    conditions.push(`g.category = $${params.length}`);
  }

  if (search.trim()) {
    params.push(`%${search.trim()}%`);
    conditions.push(
      `(g.name ILIKE $${params.length} OR g.description ILIKE $${params.length} OR g.purpose ILIKE $${params.length})`
    );
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  const result = await pool.query(
    `SELECT
       g.id,
       g.name,
       g.category,
       g.description,
       g.purpose,
       g.topics,
       g.created_by,
       g.created_at,
       g.updated_at,
       COALESCE(u.name, 'CampusConnect') AS creator_name,
       COUNT(DISTINCT gm.id)::int AS member_count,
       COUNT(DISTINCT gd.id)::int AS discussion_count,
       COALESCE(BOOL_OR(gm.user_id = $1), false) AS joined
     FROM groups g
     LEFT JOIN users u ON g.created_by = u.id
     LEFT JOIN group_members gm ON gm.group_id = g.id
     LEFT JOIN group_discussions gd ON gd.group_id = g.id
     ${where}
     GROUP BY g.id, u.name
     ORDER BY g.id ASC`,
    params
  );
  return result.rows;
}

export async function findGroupSummaryById(id, userId) {
  const result = await pool.query(
    `SELECT
       g.id,
       g.name,
       g.category,
       g.description,
       g.purpose,
       g.topics,
       g.created_by,
       g.created_at,
       g.updated_at,
       COALESCE(u.name, 'CampusConnect') AS creator_name,
       COUNT(DISTINCT gm.id)::int AS member_count,
       COUNT(DISTINCT gd.id)::int AS discussion_count,
       COALESCE(BOOL_OR(gm.user_id = $2), false) AS joined
     FROM groups g
     LEFT JOIN users u ON g.created_by = u.id
     LEFT JOIN group_members gm ON gm.group_id = g.id
     LEFT JOIN group_discussions gd ON gd.group_id = g.id
     WHERE g.id = $1
     GROUP BY g.id, u.name`,
    [id, userId]
  );
  return result.rows[0];
}

export async function findGroupRawById(id) {
  const result = await pool.query("SELECT * FROM groups WHERE id = $1", [id]);
  return result.rows[0];
}

export async function findGroupDetails(id, userId) {
  const group = await findGroupSummaryById(id, userId);
  if (!group) return null;

  const membersRes = await pool.query(
    `SELECT u.id, u.name, u.course, u.year, u.avatar_path, gm.role, gm.created_at AS joined_at
     FROM group_members gm
     JOIN users u ON u.id = gm.user_id
     WHERE gm.group_id = $1
     ORDER BY CASE WHEN gm.role = 'Lead' THEN 0 ELSE 1 END, gm.created_at ASC`,
    [id]
  );

  const discRes = await pool.query(
    `SELECT
       gd.id,
       gd.group_id,
       gd.user_id,
       COALESCE(u.name, gd.author_name) AS author,
       u.avatar_path AS author_avatar,
       gd.tag,
       gd.topic,
       gd.title,
       gd.body,
       gd.created_at,
       gd.updated_at
     FROM group_discussions gd
     LEFT JOIN users u ON gd.user_id = u.id
     WHERE gd.group_id = $1
     ORDER BY gd.created_at DESC, gd.id DESC`,
    [id]
  );

  const discIds = discRes.rows.map((d) => d.id);
  let repliesByDisc = {};
  if (discIds.length > 0) {
    const repRes = await pool.query(
      `SELECT
         dr.id,
         dr.discussion_id,
         dr.user_id,
         COALESCE(u.name, dr.author_name) AS author,
         dr.body,
         dr.created_at
       FROM discussion_replies dr
       LEFT JOIN users u ON dr.user_id = u.id
       WHERE dr.discussion_id = ANY($1::int[])
       ORDER BY dr.created_at ASC, dr.id ASC`,
      [discIds]
    );
    repliesByDisc = repRes.rows.reduce((acc, row) => {
      if (!acc[row.discussion_id]) acc[row.discussion_id] = [];
      acc[row.discussion_id].push(row);
      return acc;
    }, {});
  }

  return {
    ...group,
    members: membersRes.rows,
    discussions: discRes.rows.map((d) => ({
      ...d,
      replies: repliesByDisc[d.id] || [],
    })),
  };
}

export async function createGroup({
  name,
  category,
  description,
  purpose,
  topics,
  createdBy,
}) {
  const inserted = await pool.query(
    `INSERT INTO groups (name, category, description, purpose, topics, created_by)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id`,
    [name, category, description, purpose, topics, createdBy]
  );
  const groupId = inserted.rows[0].id;

  await pool.query(
    `INSERT INTO group_members (group_id, user_id, role)
     VALUES ($1, $2, 'Lead')
     ON CONFLICT (group_id, user_id) DO NOTHING`,
    [groupId, createdBy]
  );

  return findGroupSummaryById(groupId, createdBy);
}

export async function updateGroup(
  id,
  { name, category, description, purpose, topics },
  userId
) {
  await pool.query(
    `UPDATE groups
     SET name = $1,
         category = $2,
         description = $3,
         purpose = $4,
         topics = $5,
         updated_at = NOW()
     WHERE id = $6`,
    [name, category, description, purpose, topics, id]
  );
  return findGroupSummaryById(id, userId);
}

export async function deleteGroupById(id) {
  const result = await pool.query(
    "DELETE FROM groups WHERE id = $1 RETURNING id, name",
    [id]
  );
  return result.rows[0];
}

export async function joinGroup(groupId, userId) {
  await pool.query(
    `INSERT INTO group_members (group_id, user_id, role)
     VALUES ($1, $2, 'Member')
     ON CONFLICT (group_id, user_id) DO NOTHING`,
    [groupId, userId]
  );
  return findGroupDetails(groupId, userId);
}

export async function leaveGroup(groupId, userId) {
  await pool.query(
    "DELETE FROM group_members WHERE group_id = $1 AND user_id = $2",
    [groupId, userId]
  );
  return findGroupDetails(groupId, userId);
}

export async function isGroupMember(groupId, userId) {
  const result = await pool.query(
    "SELECT 1 FROM group_members WHERE group_id = $1 AND user_id = $2",
    [groupId, userId]
  );
  return result.rowCount > 0;
}

export async function findRecentDiscussions(limit = 6) {
  const result = await pool.query(
    `SELECT
       gd.id,
       gd.group_id,
       g.name AS group_name,
       gd.user_id,
       COALESCE(u.name, gd.author_name) AS author,
       gd.tag,
       gd.topic,
       gd.title,
       gd.body,
       gd.created_at
     FROM group_discussions gd
     JOIN groups g ON g.id = gd.group_id
     LEFT JOIN users u ON gd.user_id = u.id
     ORDER BY gd.created_at DESC, gd.id DESC
     LIMIT $1`,
    [limit]
  );
  return result.rows;
}

export async function findDiscussionById(discussionId) {
  const result = await pool.query(
    "SELECT * FROM group_discussions WHERE id = $1",
    [discussionId]
  );
  return result.rows[0];
}

export async function createDiscussion({
  groupId,
  userId,
  authorName,
  tag,
  topic,
  title,
  body,
}) {
  const inserted = await pool.query(
    `INSERT INTO group_discussions (group_id, user_id, author_name, tag, topic, title, body)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id`,
    [groupId, userId, authorName, tag, topic, title, body]
  );
  const res = await pool.query(
    `SELECT
       gd.*,
       COALESCE(u.name, gd.author_name) AS author
     FROM group_discussions gd
     LEFT JOIN users u ON gd.user_id = u.id
     WHERE gd.id = $1`,
    [inserted.rows[0].id]
  );
  return { ...res.rows[0], replies: [] };
}

export async function updateDiscussion(discussionId, { tag, topic, title, body }) {
  const res = await pool.query(
    `UPDATE group_discussions
     SET tag = $1,
         topic = $2,
         title = $3,
         body = $4,
         updated_at = NOW()
     WHERE id = $5
     RETURNING *`,
    [tag, topic, title, body, discussionId]
  );
  return res.rows[0];
}

export async function deleteDiscussionById(discussionId) {
  const res = await pool.query(
    "DELETE FROM group_discussions WHERE id = $1 RETURNING id, title",
    [discussionId]
  );
  return res.rows[0];
}

export async function createReply({ discussionId, userId, authorName, body }) {
  const inserted = await pool.query(
    `INSERT INTO discussion_replies (discussion_id, user_id, author_name, body)
     VALUES ($1, $2, $3, $4)
     RETURNING id`,
    [discussionId, userId, authorName, body]
  );
  const res = await pool.query(
    `SELECT
       dr.id,
       dr.discussion_id,
       dr.user_id,
       COALESCE(u.name, dr.author_name) AS author,
       dr.body,
       dr.created_at
     FROM discussion_replies dr
     LEFT JOIN users u ON dr.user_id = u.id
     WHERE dr.id = $1`,
    [inserted.rows[0].id]
  );
  return res.rows[0];
}
