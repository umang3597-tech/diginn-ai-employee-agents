import { NextResponse } from "next/server";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

export const runtime = "nodejs";

type Experience = {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  currency: string;
  capacity: number;
  duration: string;
  image: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
};

const dataDir = path.join(process.cwd(), "data");
const dataFile = path.join(dataDir, "diginn-experiences.json");

async function readExperiences(): Promise<Experience[]> {
  try {
    return JSON.parse(await readFile(dataFile, "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    return [];
  }
}

async function saveExperiences(experiences: Experience[]) {
  await mkdir(dataDir, { recursive: true });
  await writeFile(dataFile, JSON.stringify(experiences, null, 2), "utf8");
}

export async function GET() {
  try {
    const experiences = await readExperiences();
    return NextResponse.json({
      experiences,
      total: experiences.length,
    });
  } catch {
    return NextResponse.json(
      { error: "Could not retrieve experiences." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const action = String(body.action || "create");
    const experiences = await readExperiences();

    if (action === "create") {
      const name = String(body.name || "").trim();
      const description = String(body.description || "").trim();
      const category = String(body.category || "").trim();
      const price = Number(body.price);
      const capacity = Number(body.capacity);
      const duration = String(body.duration || "").trim();
      const image = String(body.image || "").trim();

      if (!name || !description || !category || !duration) {
        return NextResponse.json(
          { error: "Name, description, category and duration are required." },
          { status: 400 }
        );
      }

      if (
        !Number.isFinite(price) ||
        price < 0 ||
        !Number.isInteger(capacity) ||
        capacity < 1
      ) {
        return NextResponse.json(
          { error: "Enter a valid price and capacity." },
          { status: 400 }
        );
      }

      const now = new Date().toISOString();

      const experience: Experience = {
        id: randomUUID(),
        name,
        description,
        category,
        price,
        currency: "EUR",
        capacity,
        duration,
        image,
        active: body.active !== false,
        createdAt: now,
        updatedAt: now,
      };

      experiences.push(experience);
      await saveExperiences(experiences);

      return NextResponse.json({ experience }, { status: 201 });
    }

    if (action === "update") {
      const id = String(body.id || "");
      const index = experiences.findIndex((item) => item.id === id);

      if (index === -1) {
        return NextResponse.json(
          { error: "Experience not found." },
          { status: 404 }
        );
      }

      const current = experiences[index];
      const updated: Experience = {
        ...current,
        name: body.name !== undefined ? String(body.name).trim() : current.name,
        description: body.description !== undefined
          ? String(body.description).trim()
          : current.description,
        category: body.category !== undefined
          ? String(body.category).trim()
          : current.category,
        price: body.price !== undefined ? Number(body.price) : current.price,
        capacity: body.capacity !== undefined
          ? Number(body.capacity)
          : current.capacity,
        duration: body.duration !== undefined
          ? String(body.duration).trim()
          : current.duration,
        image: body.image !== undefined
          ? String(body.image).trim()
          : current.image,
        active: body.active !== undefined ? Boolean(body.active) : current.active,
        updatedAt: new Date().toISOString(),
      };

      if (
        !updated.name ||
        !updated.description ||
        !updated.category ||
        !updated.duration ||
        !Number.isFinite(updated.price) ||
        updated.price < 0 ||
        !Number.isInteger(updated.capacity) ||
        updated.capacity < 1
      ) {
        return NextResponse.json(
          { error: "Please provide valid experience details." },
          { status: 400 }
        );
      }

      experiences[index] = updated;
      await saveExperiences(experiences);

      return NextResponse.json({ experience: updated });
    }

    if (action === "delete") {
      const id = String(body.id || "");
      const remaining = experiences.filter((item) => item.id !== id);

      if (remaining.length === experiences.length) {
        return NextResponse.json(
          { error: "Experience not found." },
          { status: 404 }
        );
      }

      await saveExperiences(remaining);
      return NextResponse.json({ success: true, id });
    }

    return NextResponse.json(
      { error: "Unknown experience action." },
      { status: 400 }
    );
  } catch {
    return NextResponse.json(
      { error: "Experience request failed." },
      { status: 500 }
    );
  }
}
