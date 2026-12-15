import { ensureDatabase, testConnection } from "./db.js";
import { createUsersTable } from "../models/userModel.js";
import { createEventsTable, seedDefaultEvents } from "../models/eventModel.js";

export async function initDb() {
  await ensureDatabase();
  await testConnection();
  await createUsersTable();
  await createEventsTable();
  await seedDefaultEvents();
}
