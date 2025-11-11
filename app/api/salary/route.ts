// app/api/salary/route.ts
import { NextResponse } from "next/server";

interface TimeSeriesPoint {
  year: number;
  value: number;
}

interface SalaryResponse {
  group: string;
  timeseries: TimeSeriesPoint[];
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const group = searchParams.get("group");

  try {
    const tableId = "PA006";
    const apiUrl = `https://andmed.stat.ee/api/v1/en/stat/${tableId}`;

    const metaRes = await fetch(apiUrl, {
      headers: { Accept: "application/json" },
    });
    if (!metaRes.ok) throw new Error("Failed to load metadata");
    const meta = await metaRes.json();

    const yearVar = meta.variables.find(
      (v: any) => v.code === "Vaatlusperiood"
    );
    const allYears = yearVar?.values || [];

    const yearSet = new Set<number>();
    for (let i = allYears.length - 1; i >= 0; i--) {
      const y = Number(allYears[i].slice(0, 4));
      if (yearSet.size < 5) yearSet.add(y);
      else break;
    }
    const last5Years = allYears.filter((y: string) =>
      yearSet.has(Number(y.slice(0, 4)))
    );

    const body = {
      query: [
        { code: "Tegevusala", selection: { filter: "item", values: [group] } },
        {
          code: "Näitaja",
          selection: { filter: "item", values: ["D11_EMPL"] },
        },
        {
          code: "Vaatlusperiood",
          selection: { filter: "item", values: last5Years },
        },
      ],
      response: { format: "json-stat2" },
    };

    const res = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const txt = await res.text();
      throw new Error(
        `Statistikaamet API responded with ${res.status}: ${txt}`
      );
    }

    const data = await res.json();

    const monthly: { year: number; quarter: string; value: number }[] =
      last5Years.map((y: string, idx: number) => {
        const year = Number(y.slice(0, 4));
        const month = Number(y.slice(5, 7));
        const quarter = `Q${Math.ceil(month / 3)}`;
        return {
          year,
          quarter,
          value: Math.round(data.value[idx] || 0),
        };
      });

    const aggregated: Record<string, number[]> = {};
    monthly.forEach(({ year, quarter, value }) => {
      const key = `${year} ${quarter}`;
      if (!aggregated[key]) aggregated[key] = [];
      aggregated[key].push(value);
    });

    const timeseries: TimeSeriesPoint[] = Object.entries(aggregated).map(
      ([label, values]) => ({
        year: Number(label.split(" ")[0]),
        quarter: label.split(" ")[1],
        value: Math.round(values.reduce((a, b) => a + b, 0) / values.length),
        label,
      })
    );

    return NextResponse.json({ group, timeseries } as SalaryResponse);
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    console.error("Salary API error:", msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
