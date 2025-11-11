import { NextResponse } from "next/server";

export async function GET() {
  const apiUrl = "https://andmed.stat.ee/api/v1/en/stat/PA006";

  const res = await fetch(apiUrl, { headers: { Accept: "application/json" } });
  const data = await res.json();

  const activityVar = data.variables.find((v: any) => v.code === "Tegevusala");
  const groups = activityVar.values.map((v: string, i: number) => ({
    value: v,
    label: activityVar.valueTexts[i],
  }));

  return NextResponse.json({ groups });
}
