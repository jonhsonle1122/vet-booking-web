import { NextResponse } from "next/server";
import { currentRole } from "@/lib/admin-auth";
export const dynamic = "force-dynamic";
export async function GET() {
  const role = await currentRole();
  return NextResponse.json({ role });
}
