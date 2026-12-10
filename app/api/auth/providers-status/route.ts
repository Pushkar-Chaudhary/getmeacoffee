import { NextResponse } from "next/server";
import { isGoogleOAuthConfigured } from "@/lib/env";

export async function GET() {
  return NextResponse.json({
    googleEnabled: isGoogleOAuthConfigured(),
  });
}
