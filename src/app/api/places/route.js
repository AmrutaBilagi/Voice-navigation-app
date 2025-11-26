import { NextResponse } from "next/server";
import db from "@/lib/db";   // your DB connection

export async function POST(req) {
  const { location } = await req.json();

  // Save search record
  await db.collection("searches").insertOne({
    location,
    time: new Date().toLocaleString(),
  });

  // Fetch full history
  const history = await db.collection("searches")
    .find({})
    .sort({ _id: -1 })
    .limit(20)
    .toArray();

  return NextResponse.json({
    message: `Route to "${location}" generated. Stored permanently.`,
    history
  });
}
