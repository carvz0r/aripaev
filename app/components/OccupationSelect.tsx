"use client";

import { useEffect, useState } from "react";
import {
  Combobox,
  ComboboxButton,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
} from "@headlessui/react";
import { ChevronDownIcon } from "lucide-react";

interface Option {
  label: string;
  value: string;
}

interface GroupOption {
  value: string;
  label: string;
}

interface OccupationSelectProps {
  group: GroupOption | null;
  onChange: (val: GroupOption | null) => void;
}

export default function OccupationSelect({
  group,
  onChange,
}: OccupationSelectProps) {
  const [options, setOptions] = useState<Option[]>([]);
  const [selected, setSelected] = useState<Option | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    fetch("/api/salary/groups")
      .then((res) => res.json())
      .then((data) => {
        setOptions(data.groups);
        const initial =
          (group && data.groups.find((g: Option) => g.value === group.value)) ||
          null;
        setSelected(initial);
      })
      .catch(console.error);
  }, []);

  const filtered =
    query === ""
      ? options
      : options.filter((o) =>
          o.label.toLowerCase().includes(query.toLowerCase())
        );

  return (
    <Combobox
      value={selected}
      onChange={(opt) => {
        if (opt) {
          setSelected(opt);
          onChange(opt);
        }
      }}
    >
      <div className="relative mt-1">
        <ComboboxButton className="w-full flex relative">
          <ComboboxInput
            className="w-full border rounded pl-4 pr-8 py-3"
            displayValue={(opt: Option) => opt?.label || ""}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Select occupation"
          />
          <ChevronDownIcon className="absolute right-3 top-1/2 -translate-y-1/2 size-4 fill-white/60 group-data-hover:fill-white" />
        </ComboboxButton>

        {filtered.length > 0 && (
          <ComboboxOptions className="absolute z-10 mt-1 w-full bg-white rounded shadow-lg max-h-60 overflow-auto">
            {filtered.map((opt, i) => (
              <ComboboxOption
                key={opt.value}
                value={opt}
                className={({ selected }) =>
                  `cursor-pointer select-none p-3 ${
                    selected
                      ? "font-bold bg-blue-400 text-white"
                      : "text-gray-900"
                  } ${
                    i + 1 !== filtered.length
                      ? "border-b border-b-gray-200"
                      : ""
                  }`
                }
              >
                {opt.label}
              </ComboboxOption>
            ))}
          </ComboboxOptions>
        )}
      </div>
    </Combobox>
  );
}
