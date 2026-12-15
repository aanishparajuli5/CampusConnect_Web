import { AppError } from "../utils/AppError.js";
import { validateEvent } from "../utils/validators.js";
import {
  createEvent,
  deleteEvent,
  findAllEvents,
  findEventById,
  updateEvent,
} from "../models/eventModel.js";

function parseId(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("Invalid event ID", 400);
  }
  return id;
}

export async function getEvents(req, res) {
  const { search = "", category = "" } = req.query;
  const events = await findAllEvents({ search, category });
  res.json({ events });
}

export async function getEventById(req, res) {
  const id = parseId(req.params.id);
  const event = await findEventById(id);
  if (!event) {
    throw new AppError("Event not found", 404);
  }
  res.json({ event });
}

export async function addEvent(req, res) {
  const error = validateEvent(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const event = await createEvent({
    title: req.body.title.trim(),
    description: req.body.description.trim(),
    category: req.body.category || "Academic",
    location: req.body.location.trim(),
    eventDate: new Date(req.body.eventDate).toISOString(),
    capacity: req.body.capacity ? Number(req.body.capacity) : 50,
    createdBy: req.user.id,
  });

  res.status(201).json({
    message: "Event created successfully",
    event,
  });
}

export async function editEvent(req, res) {
  const id = parseId(req.params.id);
  const existing = await findEventById(id);
  if (!existing) {
    throw new AppError("Event not found", 404);
  }

  const error = validateEvent(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const event = await updateEvent(id, {
    title: req.body.title.trim(),
    description: req.body.description.trim(),
    category: req.body.category || existing.category,
    location: req.body.location.trim(),
    eventDate: new Date(req.body.eventDate).toISOString(),
    capacity: req.body.capacity ? Number(req.body.capacity) : existing.capacity,
  });

  res.json({
    message: "Event updated successfully",
    event,
  });
}

export async function removeEvent(req, res) {
  const id = parseId(req.params.id);
  const deleted = await deleteEvent(id);
  if (!deleted) {
    throw new AppError("Event not found", 404);
  }

  res.json({
    message: "Event deleted successfully",
    event: deleted,
  });
}
