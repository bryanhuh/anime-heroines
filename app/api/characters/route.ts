import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import cloudinary from "@/lib/cloudinary";
import { UploadApiResponse, UploadApiErrorResponse } from "cloudinary";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();

    const anilistId = Number(formData.get("anilistId"));
    const extraRaw = formData.get("extra") as string | null;
    const extra = extraRaw ? JSON.parse(extraRaw) : undefined;
    const name = formData.get("name") as string;
    const description = formData.get("description") as string;
    const imageUrl = formData.get("imageUrl") as string;
    const bgImage = formData.get("bgImage") as File | null;

    const existing = await prisma.character.findUnique({
      where: { anilistId },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Character already exists in the database." },
        { status: 409 } // Conflict
      );
    }

    let bgImageUrl: string | null = null;

    // ✅ Only upload if character doesn't exist
    if (bgImage) {
      const bytes = await bgImage.arrayBuffer();
      const buffer = Buffer.from(bytes);

      const uploadRes: UploadApiResponse = await new Promise(
        (resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream(
            { folder: "heroines_bg" },
            (
              error: UploadApiErrorResponse | undefined,
              result: UploadApiResponse | undefined
            ) => {
              if (error) reject(error);
              else if (result) resolve(result);
            }
          );
          stream.end(buffer);
        }
      );

      bgImageUrl = uploadRes.secure_url;
    }

    const character = await prisma.character.create({
      data: {
        anilistId,
        name,
        description,
        imageUrl,
        bgImageUrl,
        extra,
      },
    });

    return NextResponse.json(character, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof Error) {
      console.error(error.message);
    }

    // Prisma duplicate error
    if (typeof error === "object" && error !== null && "code" in error) {
      const prismaError = error as { code: string };
      if (prismaError.code === "P2002") {
        return NextResponse.json(
          { error: "Character with this AniList ID already exists." },
          { status: 409 }
        );
      }
    }

    return NextResponse.json(
      { error: "Error saving character" },
      { status: 500 }
    );
  }
}
