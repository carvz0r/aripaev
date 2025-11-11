// app/api/summary/route.ts
import { NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

interface TimeSeriesPoint {
  year: number;
  value: number;
}

interface SummaryRequest {
  group: string;
  timeseries: TimeSeriesPoint[];
}

export async function POST(req: Request) {
  try {
    const body: SummaryRequest = await req.json();
    const { group, timeseries } = body;

    if (!timeseries || timeseries.length === 0) {
      return NextResponse.json(
        { summary: "No salary data available." },
        { status: 400 }
      );
    }

    const timeseriesText = timeseries
      .map((p) => `${p.year}: €${p.value}`)
      .join(", ");

    const prompt = `
You are an expert on salary trends. 
Here is the monthly average salary data in Estonia for the occupation/group "${group}" for the last years: ${timeseriesText}. 

Please provide a concise summary in plain English:
- Explain the salary trend (growth or decrease)
- Give a possible forecast for the next few years
- Suggest ways to increase salary in this field (skills, positions, etc.)
`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
    });

    const summary =
      completion.choices[0]?.message?.content || "No summary generated.";

    return NextResponse.json({ summary });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    console.error("Summary API error:", msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
