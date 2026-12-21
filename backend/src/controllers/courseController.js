import { AppError } from "../utils/AppError.js";
import { validateCourse } from "../utils/validators.js";
import { removeUpload, uploadPath } from "../utils/files.js";
import * as Course from "../models/courseModel.js";

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid course id", 400);
  }
  return id;
}

async function getCourseOr404(id) {
  const course = await Course.findById(id);
  if (!course) {
    throw new AppError("Course not found", 404);
  }
  return course;
}

function publicCourse(course) {
  const { material_path: materialPath, ...rest } = course;
  return { ...rest, has_material: Boolean(materialPath) };
}

export async function listCourses(req, res) {
  res.json(await Course.findAll(req.user.id));
}

export async function getCourse(req, res) {
  const course = await getCourseOr404(parseId(req.params.id));
  res.json(publicCourse(course));
}

export async function createCourse(req, res) {
  const error = validateCourse(req.body);
  if (error) {
    throw new AppError(error, 400);
  }
  const { code, title, credits } = req.body;
  const course = await Course.create(
    code.trim().toUpperCase(),
    title.trim(),
    Number(credits)
  );
  res.status(201).json(publicCourse(course));
}

export async function updateCourse(req, res) {
  const id = parseId(req.params.id);
  const error = validateCourse(req.body);
  if (error) {
    throw new AppError(error, 400);
  }
  const { code, title, credits } = req.body;
  const course = await Course.update(
    id,
    code.trim().toUpperCase(),
    title.trim(),
    Number(credits)
  );
  if (!course) {
    throw new AppError("Course not found", 404);
  }
  res.json(publicCourse(course));
}

export async function deleteCourse(req, res) {
  const course = await Course.remove(parseId(req.params.id));
  if (!course) {
    throw new AppError("Course not found", 404);
  }
  await removeUpload(course.material_path);
  res.json({ message: "Course deleted" });
}

export async function uploadMaterial(req, res) {
  if (!req.file) {
    throw new AppError("Choose a PDF to upload", 400);
  }
  const newPath = `documents/${req.file.filename}`;
  try {
    const course = await getCourseOr404(parseId(req.params.id));
    const updated = await Course.setMaterial(course.id, newPath);
    await removeUpload(course.material_path);
    res.json({ message: "Material uploaded", course: publicCourse(updated) });
  } catch (error) {
    await removeUpload(newPath);
    throw error;
  }
}

export async function deleteMaterial(req, res) {
  const course = await getCourseOr404(parseId(req.params.id));
  const updated = await Course.setMaterial(course.id, null);
  await removeUpload(course.material_path);
  res.json({ message: "Material removed", course: publicCourse(updated) });
}

export async function downloadMaterial(req, res, next) {
  const course = await getCourseOr404(parseId(req.params.id));
  if (!course.material_path) {
    throw new AppError("This course has no material", 404);
  }
  const allowed =
    req.user.role === "admin" ||
    (await Course.isEnrolled(req.user.id, course.id));
  if (!allowed) {
    throw new AppError("Enroll in this course to open its material", 403);
  }
  res.sendFile(
    uploadPath(course.material_path),
    {
      headers: {
        "Content-Disposition": `inline; filename="${course.code}.pdf"`,
      },
    },
    (err) => {
      if (err && !res.headersSent) {
        next(new AppError("File not found", 404));
      }
    }
  );
}

export async function enroll(req, res) {
  const course = await getCourseOr404(parseId(req.params.id));
  try {
    const enrollment = await Course.enroll(req.user.id, course.id);
    res.status(201).json({ message: `Enrolled in ${course.code}`, enrollment });
  } catch (error) {
    if (error.code === "23505") {
      throw new AppError("You are already enrolled in this course", 409);
    }
    throw error;
  }
}

export async function unenroll(req, res) {
  const course = await getCourseOr404(parseId(req.params.id));
  const removed = await Course.unenroll(req.user.id, course.id);
  if (!removed) {
    throw new AppError("You are not enrolled in this course", 404);
  }
  res.json({ message: `You left ${course.code}` });
}

export async function listEnrolled(req, res) {
  const course = await getCourseOr404(parseId(req.params.id));
  res.json(await Course.listEnrolledUsers(course.id));
}
