import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma"

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const character = await prisma.character.create({
      data: {
        anilistId: body.anilistId,
        name: body.name,
        description: body.description,
        imageUrl: body.imageUrl,
        extra: body.extra,
      },
    });

    return NextResponse.json(character, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Error saving character" }, { status: 500 });
  }
}
