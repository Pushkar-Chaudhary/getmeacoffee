import { connection, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db";

export async function GET() {
  await connection();
  try {
    await connectToDatabase();
    const db = mongoose.connection.db;
    if (!db) throw new Error("MongoDB connection is unavailable.");
    await db.command({ ping: 1 });
    return NextResponse.json({ status: "ok" }, { status: 200 });
  } catch (error) {
    console.error("[api/health] Dependency check failed:", error);
    return NextResponse.json({ status: "unavailable" }, { status: 503 });
  }
}
