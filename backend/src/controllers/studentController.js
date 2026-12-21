import { AppError } from "../utils/AppError.js";
import { validateStudent } from "../utils/validators.js";
import * as Student from "../models/studentModel.js";

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid student id", 400);
  }
  return id;
}

export async function getStudents(req, res) {
  const { course, search } = req.query;
  const students = await Student.findAll({ course, search });
  res.json(students);
}

export async function getStudentsById(req, res) {
  const student = await Student.findById(parseId(req.params.id));
  if (!student) {
    throw new AppError("Student not found", 404);
  }
  res.json(student);
}

export async function createStudent(req, res) {
  const error = validateStudent(req.body);
  if (error) {
    throw new AppError(error, 400);
  }
  const student = await Student.create(
    req.body.name.trim(),
    req.body.course.trim()
  );
  res.status(201).json(student);
}

export async function updateStudent(req, res) {
  const id = parseId(req.params.id);
  const error = validateStudent(req.body);
  if (error) {
    throw new AppError(error, 400);
  }
  const student = await Student.update(
    id,
    req.body.name.trim(),
    req.body.course.trim()
  );
  if (!student) {
    throw new AppError("Student not found", 404);
  }
  res.json(student);
}

export async function deleteStudents(req, res) {
  const student = await Student.remove(parseId(req.params.id));
  if (!student) {
    throw new AppError("Student not found", 404);
  }
  res.json({ message: "Student deleted", student });
}
