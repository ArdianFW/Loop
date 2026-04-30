import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { badRequest, ok, unauthorized } from "@/lib/http";

export const runtime = "nodejs";

const maxFileSize = 2 * 1024 * 1024;
const mimeExtensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function POST(request: Request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return unauthorized("Authentication required");
  }

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return badRequest("KTP image file is required");
  }

  const extension = mimeExtensions[file.type];

  if (!extension) {
    return badRequest("KTP file must be a JPG, PNG, or WebP image");
  }

  if (file.size > maxFileSize) {
    return badRequest("KTP image must be 2 MB or smaller");
  }

  const uploadDir = path.join(process.cwd(), "public", "uploads", "ktp");
  await mkdir(uploadDir, { recursive: true });

  const filename = `${session.user.id}-${Date.now()}.${extension}`;
  const filepath = path.join(uploadDir, filename);
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(filepath, buffer);

  return ok({
    filename: file.name,
    size: file.size,
    type: file.type,
    url: `/uploads/ktp/${filename}`,
  });
}
