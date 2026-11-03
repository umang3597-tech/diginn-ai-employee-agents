
import { NextResponse } from "next/server";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

export const runtime = "nodejs";

type WorkflowItem = {
  id: string;
  type: "lead" | "task";
  title: string;
  category: string;
  owner: string;
  status: string;
  details: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
};

const dataDir = path.join(process.cwd(), "data");
const dataFile = path.join(dataDir, "diginn-workflow.json");

async function readItems(): Promise<WorkflowItem[]> {
  try {
    return JSON.parse(await readFile(dataFile, "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    return [];
  }
}

async function saveItems(items: WorkflowItem[]) {
  await mkdir(dataDir, { recursive: true });
  await writeFile(dataFile, JSON.stringify(items, null, 2), "utf8");
}

export async function GET() {
  try {
    return NextResponse.json({ items: await readItems() });
  } catch {
    return NextResponse.json(
      { error: "Could not read the workflow." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const action = String(body.action || "");

    if (action === "add-lead" || action === "add-task") {
      const title = String(body.title || "").trim();
      if (!title) {
        return NextResponse.json(
          { error: "A title is required." },
          { status: 400 }
        );
      }

      const item: WorkflowItem = {
        id: randomUUID(),
        type: action === "add-lead" ? "lead" : "task",
        title,
        category: String(body.category || "General"),
        owner:
          action === "add-lead"
            ? "Marketing Agent"
            : String(body.owner || "Operations Coordinator"),
        status: action === "add-lead" ? "New Lead" : "Pending",
        details:
          body.details && typeof body.details === "object"
            ? body.details
            : {},
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const items = await readItems();
      items.push(item);
      await saveItems(items);

      return NextResponse.json({ item }, { status: 201 });
    }

    if (action === "update-status") {
      const id = String(body.id || "");
      const status = String(body.status || "");
      const allowedStatuses = [
        "New Lead",
        "Contact Ready",
        "Awaiting Reply",
        "Onboarding",
        "In Review",
        "Approved",
        "Completed",
      ];

      if (!allowedStatuses.includes(status)) {
        return NextResponse.json(
          { error: "Invalid workflow status." },
          { status: 400 }
        );
      }

      const items = await readItems();
      const index = items.findIndex((item) => item.id === id);

      if (index === -1) {
        return NextResponse.json(
          { error: "Workflow item not found." },
          { status: 404 }
        );
      }

      items[index] = {
        ...items[index],
        status,
        updatedAt: new Date().toISOString(),
      };

      await saveItems(items);
      return NextResponse.json({ item: items[index] });
    }

    return NextResponse.json(
      { error: "Unknown workflow action." },
      { status: 400 }
    );
  } catch {
    return NextResponse.json(
      { error: "Workflow request failed." },
      { status: 500 }
    );
  }
}
