import { NextResponse } from "next/server";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

export const runtime = "nodejs";

type Booking = {
  id: string;
  experienceName: string;
  category: string;
  customerName: string;
  customerEmail: string;
  date: string;
  time: string;
  partySize: number;
  total: number;
  currency: string;
  status: "Pending" | "Confirmed" | "Completed" | "Cancelled";
  notes: string;
  createdAt: string;
  updatedAt: string;
};

const dataDir = path.join(process.cwd(), "data");
const dataFile = path.join(dataDir, "diginn-bookings.json");

async function readBookings(): Promise<Booking[]> {
  try {
    return JSON.parse(await readFile(dataFile, "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    return [];
  }
}

async function saveBookings(bookings: Booking[]) {
  await mkdir(dataDir, { recursive: true });
  await writeFile(dataFile, JSON.stringify(bookings, null, 2), "utf8");
}

export async function GET() {
  try {
    const bookings = await readBookings();
    return NextResponse.json({ bookings, total: bookings.length });
  } catch {
    return NextResponse.json(
      { error: "Could not retrieve bookings." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const action = String(body.action || "create");

    if (action === "create") {
      const experienceName = String(body.experienceName || "").trim();
      const customerName = String(body.customerName || "").trim();
      const customerEmail = String(body.customerEmail || "").trim();
      const category = String(body.category || "").trim();
      const date = String(body.date || "").trim();
      const time = String(body.time || "").trim();
      const partySize = Number(body.partySize);
      const total = Number(body.total ?? 0);

      if (
        !experienceName ||
        !customerName ||
        !customerEmail ||
        !category ||
        !date ||
        !time
      ) {
        return NextResponse.json(
          { error: "Experience, category, customer, email, date and time are required." },
          { status: 400 }
        );
      }

      if (
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail) ||
        !Number.isInteger(partySize) ||
        partySize < 1 ||
        !Number.isFinite(total) ||
        total < 0
      ) {
        return NextResponse.json(
          { error: "Please provide valid customer, party size and price details." },
          { status: 400 }
        );
      }

      const now = new Date().toISOString();

      const booking: Booking = {
        id: randomUUID(),
        experienceName,
        category,
        customerName,
        customerEmail,
        date,
        time,
        partySize,
        total,
        currency: "EUR",
        status: "Pending",
        notes: String(body.notes || "").trim(),
        createdAt: now,
        updatedAt: now,
      };

      const bookings = await readBookings();
      bookings.push(booking);
      await saveBookings(bookings);

      return NextResponse.json({ booking }, { status: 201 });
    }

    if (action === "update-status") {
      const id = String(body.id || "");
      const status = String(body.status || "");
      const allowedStatuses = [
        "Pending",
        "Confirmed",
        "Completed",
        "Cancelled",
      ];

      if (!allowedStatuses.includes(status)) {
        return NextResponse.json(
          { error: "Invalid booking status." },
          { status: 400 }
        );
      }

      const bookings = await readBookings();
      const index = bookings.findIndex((booking) => booking.id === id);

      if (index === -1) {
        return NextResponse.json(
          { error: "Booking not found." },
          { status: 404 }
        );
      }

      bookings[index] = {
        ...bookings[index],
        status: status as Booking["status"],
        updatedAt: new Date().toISOString(),
      };

      await saveBookings(bookings);

      return NextResponse.json({ booking: bookings[index] });
    }

    return NextResponse.json(
      { error: "Unknown booking action." },
      { status: 400 }
    );
  } catch {
    return NextResponse.json(
      { error: "Booking request failed." },
      { status: 500 }
    );
  }
}
