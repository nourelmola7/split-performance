"use client";

import { Input } from "@/components/ui/Input";

type SearchInputProps = {
  label?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  value: string;
};

export function SearchInput({
  label = "Search",
  onChange,
  placeholder = "Search records",
  value
}: SearchInputProps) {
  return (
    <Input
      id={`search-${label.toLowerCase().replaceAll(" ", "-")}`}
      label={label}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      type="search"
      value={value}
    />
  );
}
