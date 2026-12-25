import path from "node:path";
import { fileURLToPath } from "node:url";

export const UPLOAD_ROOT = fileURLToPath(
  new URL("../../uploads", import.meta.url)
);
