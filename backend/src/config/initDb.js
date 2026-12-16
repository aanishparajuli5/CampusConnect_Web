import { ensureDatabase, testConnection } from "./db.js";
import { createUsersTable, seedDefaultUsers } from "../models/userModel.js";
import { createEventsTable, seedDefaultEvents } from "../models/eventModel.js";

export async function initDb() {
  await ensureDatabase();
  await testConnection();
  await createUsersTable();
  if (process.env.NODE_ENV !== "production") {
    await seedDefaultUsers();
  }
  await createEventsTable();
  await seedDefaultEvents();
}
