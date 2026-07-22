"use client";

import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Props = {
  id: string;
  value: string;
  options: string[];
  placeholder?: string;
  onChange: (value: string) => void;
};

export function RoleNameInput({ id, value, options, placeholder = "Select or type a role", onChange }: Props) {
  return (
    <div className="relative">
      <Input
        list={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={value ? "pr-11" : undefined}
      />
      <datalist id={id}>
        {options.map((role) => (
          <option key={role} value={role} />
        ))}
      </datalist>
      {value ? (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Clear role"
          className="absolute right-0 top-0 h-10 w-10"
          onClick={() => onChange("")}
        >
          <X className="h-4 w-4" />
        </Button>
      ) : null}
    </div>
  );
}
