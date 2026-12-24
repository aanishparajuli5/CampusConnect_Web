import { AppError } from "../utils/AppError.js";
import { validateDiscussion, validateGroup } from "../utils/validators.js";
import * as Group from "../models/groupModel.js";

function parseId(value, label = "ID") {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError(`Invalid ${label}`, 400);
  }
  return id;
}

function normalizeTopics(topics, fallbackCategory) {
  if (Array.isArray(topics)) {
    const clean = topics.map((t) => String(t).trim()).filter(Boolean);
    return clean.length ? clean : [fallbackCategory];
  }
  if (typeof topics === "string") {
    const clean = topics
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    return clean.length ? clean : [fallbackCategory];
  }
  return [fallbackCategory];
}

export async function getGroups(req, res) {
  const { search = "", category = "" } = req.query;
  const groups = await Group.findAllGroups(req.user.id, { search, category });
  res.json({ groups });
}

export async function getRecentDiscussions(req, res) {
  const discussions = await Group.findRecentDiscussions(8);
  res.json({ discussions });
}

export async function getGroupById(req, res) {
  const id = parseId(req.params.id, "group ID");
  const group = await Group.findGroupDetails(id, req.user.id);
  if (!group) {
    throw new AppError("Group not found", 404);
  }
  res.json({ group });
}

export async function addGroup(req, res) {
  const error = validateGroup(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const category = req.body.category || "Coding";
  const description = req.body.description.trim();
  const purpose =
    typeof req.body.purpose === "string" && req.body.purpose.trim()
      ? req.body.purpose.trim()
      : description;

  const group = await Group.createGroup({
    name: req.body.name.trim(),
    category,
    description,
    purpose,
    topics: normalizeTopics(req.body.topics, category),
    createdBy: req.user.id,
  });

  res.status(201).json({
    message: "Group created successfully",
    group,
  });
}

export async function editGroup(req, res) {
  const id = parseId(req.params.id, "group ID");
  const existing = await Group.findGroupRawById(id);
  if (!existing) {
    throw new AppError("Group not found", 404);
  }

  const isOwner = existing.created_by === req.user.id;
  if (req.user.role !== "admin" && !isOwner) {
    throw new AppError(
      "Forbidden: only an admin or the group creator can update this group",
      403
    );
  }

  const error = validateGroup(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const category = req.body.category || existing.category;
  const description = req.body.description.trim();
  const purpose =
    typeof req.body.purpose === "string" && req.body.purpose.trim()
      ? req.body.purpose.trim()
      : existing.purpose || description;

  const group = await Group.updateGroup(
    id,
    {
      name: req.body.name.trim(),
      category,
      description,
      purpose,
      topics: normalizeTopics(req.body.topics ?? existing.topics, category),
    },
    req.user.id
  );

  res.json({
    message: "Group updated successfully",
    group,
  });
}

export async function removeGroup(req, res) {
  const id = parseId(req.params.id, "group ID");
  const existing = await Group.findGroupRawById(id);
  if (!existing) {
    throw new AppError("Group not found", 404);
  }

  const isOwner = existing.created_by === req.user.id;
  if (req.user.role !== "admin" && !isOwner) {
    throw new AppError(
      "Forbidden: only an admin or the group creator can delete this group",
      403
    );
  }

  const deleted = await Group.deleteGroupById(id);
  res.json({
    message: "Group deleted successfully",
    group: deleted,
  });
}

export async function joinGroup(req, res) {
  const id = parseId(req.params.id, "group ID");
  const existing = await Group.findGroupRawById(id);
  if (!existing) {
    throw new AppError("Group not found", 404);
  }
  const group = await Group.joinGroup(id, req.user.id);
  res.json({ message: `Joined ${existing.name}`, group });
}

export async function leaveGroup(req, res) {
  const id = parseId(req.params.id, "group ID");
  const existing = await Group.findGroupRawById(id);
  if (!existing) {
    throw new AppError("Group not found", 404);
  }
  const group = await Group.leaveGroup(id, req.user.id);
  res.json({ message: `Left ${existing.name}`, group });
}

export async function addDiscussion(req, res) {
  const groupId = parseId(req.params.id, "group ID");
  const existing = await Group.findGroupRawById(groupId);
  if (!existing) {
    throw new AppError("Group not found", 404);
  }

  const member = await Group.isGroupMember(groupId, req.user.id);
  if (req.user.role !== "admin" && !member) {
    throw new AppError("Join this group first to post a discussion", 403);
  }

  const error = validateDiscussion(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const discussion = await Group.createDiscussion({
    groupId,
    userId: req.user.id,
    authorName: req.user.name,
    tag: req.body.tag || "Discussion",
    topic: req.body.topic?.trim() || existing.category,
    title: req.body.title.trim(),
    body: req.body.body.trim(),
  });

  res.status(201).json({
    message: "Discussion posted successfully",
    discussion,
  });
}

export async function editDiscussion(req, res) {
  const groupId = parseId(req.params.id, "group ID");
  const discussionId = parseId(req.params.discussionId, "discussion ID");
  const existing = await Group.findDiscussionById(discussionId);

  if (!existing || existing.group_id !== groupId) {
    throw new AppError("Discussion not found", 404);
  }

  const isAuthor = existing.user_id === req.user.id;
  if (req.user.role !== "admin" && !isAuthor) {
    throw new AppError(
      "Forbidden: only an admin or the author can edit this discussion",
      403
    );
  }

  const error = validateDiscussion(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const updated = await Group.updateDiscussion(discussionId, {
    tag: req.body.tag || existing.tag,
    topic: req.body.topic?.trim() || existing.topic,
    title: req.body.title.trim(),
    body: req.body.body.trim(),
  });

  res.json({
    message: "Discussion updated successfully",
    discussion: updated,
  });
}

export async function removeDiscussion(req, res) {
  const groupId = parseId(req.params.id, "group ID");
  const discussionId = parseId(req.params.discussionId, "discussion ID");
  const existing = await Group.findDiscussionById(discussionId);

  if (!existing || existing.group_id !== groupId) {
    throw new AppError("Discussion not found", 404);
  }

  const isAuthor = existing.user_id === req.user.id;
  if (req.user.role !== "admin" && !isAuthor) {
    throw new AppError(
      "Forbidden: only an admin or the author can delete this discussion",
      403
    );
  }

  const deleted = await Group.deleteDiscussionById(discussionId);
  res.json({
    message: "Discussion deleted successfully",
    discussion: deleted,
  });
}

export async function addReply(req, res) {
  const groupId = parseId(req.params.id, "group ID");
  const discussionId = parseId(req.params.discussionId, "discussion ID");
  const existing = await Group.findDiscussionById(discussionId);

  if (!existing || existing.group_id !== groupId) {
    throw new AppError("Discussion not found", 404);
  }

  const member = await Group.isGroupMember(groupId, req.user.id);
  if (req.user.role !== "admin" && !member) {
    throw new AppError("Join this group first to reply", 403);
  }

  const body = typeof req.body?.body === "string" ? req.body.body.trim() : "";
  if (body.length < 2) {
    throw new AppError("Reply must be at least 2 characters", 400);
  }

  const reply = await Group.createReply({
    discussionId,
    userId: req.user.id,
    authorName: req.user.name,
    body,
  });

  res.status(201).json({
    message: "Reply added",
    reply,
  });
}
