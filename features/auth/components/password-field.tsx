"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type PasswordFieldProps = {
  autoComplete: "current-password" | "new-password";
  // A rule shown under the field before the user types, such as "At least 8 characters".
  hint?: string;
};

// A password box with a Show/Hide button inside it, so people can check what they typed.
export function PasswordField({ autoComplete, hint }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor="password">Password</Label>
      <div className="relative">
        <Input
          id="password"
          name="password"
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          aria-describedby={hint ? "password-hint" : undefined}
          required
          className="pr-[76px]"
        />
        <button
          type="button"
          onClick={() => setVisible((shown) => !shown)}
          aria-controls="password"
          aria-pressed={visible}
          className="absolute inset-y-1.5 right-1.5 rounded-xl px-3.5 text-[15px] font-semibold text-app-muted outline-none hover:text-white focus-visible:ring-[3px] focus-visible:ring-ring/60"
        >
          {visible ? "Hide" : "Show"}
        </button>
      </div>
      {hint ? (
        <p id="password-hint" className="text-sm text-app-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
