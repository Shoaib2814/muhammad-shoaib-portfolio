import { NextResponse } from "next/server";
import { getPublicPortfolioData } from "@/lib/portfolio-data";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await getPublicPortfolioData();
  return NextResponse.json(data);
}
