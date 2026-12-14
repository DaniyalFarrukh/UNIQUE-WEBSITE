import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/guard";

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "File is required" }, { status: 400 });
  }

  const isVideo = file.type.startsWith("video/");
  const isImage = file.type.startsWith("image/");
  if (!isVideo && !isImage) {
    return NextResponse.json(
      { error: "Only image and video uploads are supported" },
      { status: 400 }
    );
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const objectPath = `uploads/${Date.now()}-${safeName}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error } = await auth.admin.storage
    .from("product-media")
    .upload(objectPath, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  const { data: publicData } = auth.admin.storage
    .from("product-media")
    .getPublicUrl(objectPath);

  return NextResponse.json(
    {
      url: publicData.publicUrl,
      media_type: isVideo ? "video" : "image",
      alt_text: file.name.replace(/\.[^.]+$/, ""),
    },
    { status: 201 }
  );
}
