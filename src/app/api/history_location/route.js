
import { NextResponse } from "next/server";
import db from "@/lib/db";

export async function GET() {
  const history = await db.collection("searches")
    .find({})
    .sort({ _id: -1 })
    .limit(20)
    .toArray();

  return NextResponse.json(history);
}
