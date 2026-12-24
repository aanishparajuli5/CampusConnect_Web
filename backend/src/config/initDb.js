import { ensureDatabase, testConnection } from "./db.js";
import { createUsersTable, seedDefaultUsers } from "../models/userModel.js";
import { createEventsTable, seedDefaultEvents } from "../models/eventModel.js";
import { createStudentsTable, seedStudents } from "../models/studentModel.js";
import {
  createResourcesTable,
  seedDefaultResources,
} from "../models/resourceModel.js";
import { createCourseTables, seedCourses } from "../models/courseModel.js";
import {
  createGroupTables,
  seedDefaultGroups,
} from "../models/groupModel.js";

export async function initDb() {
  await ensureDatabase();
  await testConnection();
  await createUsersTable();
  if (process.env.NODE_ENV !== "production") {
    await seedDefaultUsers();
  }
  await createStudentsTable();
  await seedStudents();
  await createCourseTables();
  await seedCourses();
  await createEventsTable();
  await seedDefaultEvents();
  await createResourcesTable();
  await seedDefaultResources();
  await createGroupTables();
  await seedDefaultGroups();
}
