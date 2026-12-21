import { AppError } from "../utils/AppError.js";
import { validateResource } from "../utils/validators.js";
import { removeUpload, uploadPath } from "../utils/files.js";
import {
  createResource,
  deleteResourceById,
  findAllResources,
  findResourceById,
  updateResourceById,
} from "../models/resourceModel.js";

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid resource ID", 400);
  }
  return id;
}

export async function getResources(req, res) {
  const { category = "", search = "" } = req.query;
  const resources = await findAllResources({ category, search });
  res.json({ resources });
}

export async function addResource(req, res) {
  const error = validateResource(req.body);
  const newFilePath = req.file ? `documents/${req.file.filename}` : null;

  if (error) {
    await removeUpload(newFilePath);
    throw new AppError(error, 400);
  }

  const trimmedLink =
    typeof req.body.link === "string" ? req.body.link.trim() : "";

  if (!newFilePath && !trimmedLink) {
    throw new AppError("Please upload a PDF file or paste a resource link", 400);
  }

  try {
    const resource = await createResource({
      title: req.body.title.trim(),
      description: req.body.description.trim(),
      category: req.body.category || "Notes",
      type: newFilePath ? "PDF" : "Link",
      filePath: newFilePath,
      link: trimmedLink,
      createdBy: req.user.id,
      authorName: req.user.name,
    });

    res.status(201).json({
      message: "Resource uploaded successfully",
      resource,
    });
  } catch (err) {
    await removeUpload(newFilePath);
    throw err;
  }
}

export async function downloadResourceFile(req, res, next) {
  const resource = await findResourceById(parseId(req.params.id));
  if (!resource) {
    throw new AppError("Resource not found", 404);
  }
  if (!resource.file_path) {
    throw new AppError("This resource does not have an attached PDF file", 404);
  }

  const safeName = resource.title
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/^-|-$/g, "") || "resource";

  res.sendFile(
    uploadPath(resource.file_path),
    {
      headers: {
        "Content-Disposition": `inline; filename="${safeName}.pdf"`,
      },
    },
    (err) => {
      if (err && !res.headersSent) {
        next(new AppError("File not found", 404));
      }
    }
  );
}

export async function editResource(req, res) {
  const id = parseId(req.params.id);
  const existing = await findResourceById(id);
  const newFilePath = req.file ? `documents/${req.file.filename}` : null;

  if (!existing) {
    await removeUpload(newFilePath);
    throw new AppError("Resource not found", 404);
  }

  const isOwner = existing.created_by === req.user.id;
  if (req.user.role !== "admin" && !isOwner) {
    await removeUpload(newFilePath);
    throw new AppError(
      "Forbidden: only an admin or the uploader can update this resource",
      403
    );
  }

  const error = validateResource(req.body);
  if (error) {
    await removeUpload(newFilePath);
    throw new AppError(error, 400);
  }

  const trimmedLink =
    typeof req.body.link === "string"
      ? req.body.link.trim()
      : existing.link || "";

  const finalFilePath = newFilePath ?? existing.file_path;
  if (!finalFilePath && !trimmedLink) {
    throw new AppError("Please upload a PDF file or paste a resource link", 400);
  }

  try {
    const updated = await updateResourceById(id, {
      title: req.body.title.trim(),
      description: req.body.description.trim(),
      category: req.body.category || existing.category,
      type: finalFilePath ? "PDF" : "Link",
      filePath: finalFilePath,
      link: trimmedLink,
    });

    if (newFilePath && existing.file_path && existing.file_path !== newFilePath) {
      await removeUpload(existing.file_path);
    }

    res.json({
      message: "Resource updated successfully",
      resource: updated,
    });
  } catch (err) {
    await removeUpload(newFilePath);
    throw err;
  }
}

export async function removeResource(req, res) {
  const id = parseId(req.params.id);
  const existing = await findResourceById(id);
  if (!existing) {
    throw new AppError("Resource not found", 404);
  }

  const isOwner = existing.created_by === req.user.id;
  if (req.user.role !== "admin" && !isOwner) {
    throw new AppError(
      "Forbidden: only an admin or the uploader can delete this resource",
      403
    );
  }

  const deleted = await deleteResourceById(id);
  await removeUpload(deleted?.file_path);

  res.json({
    message: "Resource deleted successfully",
    resource: deleted,
  });
}
