"use client";

import { useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import OccupationSelect from "./OccupationSelect";
import { Button } from "@headlessui/react";

type LoadingStep = "idle" | "processing" | "generating";

interface TimeSeriesPoint {
  year: number;
  value: number;
}

interface GroupOption {
  value: string;
  label: string;
}

export default function SalaryAnalyzer() {
  const [group, setGroup] = useState<GroupOption | null>(null);
  const [timeseries, setTimeseries] = useState<TimeSeriesPoint[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [summary, setSummary] = useState<string>("");
  const [step, setStep] = useState<LoadingStep>("generating");

  async function handleAnalyze() {
    if (!group) return;
    setLoading(true);
    try {
      setStep("processing");
      const res = await fetch(`/api/salary?group=${group.value}`);
      const data: { timeseries: TimeSeriesPoint[] } = await res.json();
      
      await new Promise((resolve) => setTimeout(resolve, 700));
      setStep("generating");
      const summaryRes = await fetch("/api/summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          group: group.label,
          timeseries: data.timeseries,
        }),
      });
      const summaryData = await summaryRes.json();
      setSummary(summaryData.summary);
      setTimeseries(data.timeseries);
    } catch (e) {
      console.error(e);
    } finally {
      await new Promise((resolve) => setTimeout(resolve, 700));
      setLoading(false);
      setStep("idle");
    }
  }

  const stepLabels: Record<LoadingStep, string> = {
    idle: "",
    processing: "Processing data...",
    generating: "Generating report...",
  };

  return (
    <div className="w-full space-y-4">
      <div className="flex flex-col w-full gap-10">
        <OccupationSelect group={group} onChange={setGroup} />
        <Button
          onClick={handleAnalyze}
          disabled={loading}
          className="flex gap-4 bg-blue-500 text-white px-10 py-3 rounded-xl mx-auto"
        >
          Analyze
        </Button>
      </div>

      <div className="flex flex-col w-full gap-4 relative">
        {loading && step !== "idle" && (
          <div className="flex items-center justify-center absolute left-0 right-0 top-25 flex items-center gap-4 text-gray-700">
            <span>{stepLabels[step]}</span>
            <div className="relative w-10 h-10">
              <div className="loading" />
            </div>
          </div>
        )}
        <div className="relative" style={{opacity: loading ? 0.2 : 1}}>
          {/* Overlay */}
          {timeseries.length > 0 && (
            <>
              <h2 className="mb-2 text-xl font-semibold">
                Average salary: €
                {timeseries[timeseries.length - 1].value.toLocaleString()}
              </h2>

              {summary && (
                <div className="p-4 bg-gray-100 rounded-lg whitespace-pre-wrap">
                  {summary}
                </div>
              )}

              <div className="h-64">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mx-auto">
                  Average gross earnings
                </h2>
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart
                    data={timeseries}
                    margin={{ top: 20, right: 30, left: 0, bottom: 20 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                    <YAxis tickFormatter={(val) => `${val}€`} />
                    <Tooltip
                      formatter={(value: number) => [
                        `${value} €`,
                        "Average monthly salary",
                      ]}
                      labelFormatter={(label: string) => label}
                    />
                    <Line
                      type="monotone"
                      dataKey="value"
                      stroke="#2563eb"
                      strokeWidth={2}
                      dot={{ r: 3 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
