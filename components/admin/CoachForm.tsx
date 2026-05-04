"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

type CoachFormMode = "create" | "edit";

export type CoachFormValues = {
  name: string;
  password?: string;
  username: string;
};

type CoachFormProps = {
  initialValues?: Partial<CoachFormValues>;
  isSubmitting?: boolean;
  mode?: CoachFormMode;
  onCancel: () => void;
  onSubmit: (values: CoachFormValues) => void;
  submitLabel?: string;
};

export function CoachForm({
  initialValues,
  isSubmitting = false,
  mode = "create",
  onCancel,
  onSubmit,
  submitLabel
}: CoachFormProps) {
  const [name, setName] = useState(initialValues?.name ?? "");
  const [username, setUsername] = useState(initialValues?.username ?? "");
  const [password, setPassword] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    onSubmit({
      name: name.trim(),
      password: mode === "create" ? password : undefined,
      username: username.trim()
    });
  }

  return (
    <form className="grid gap-4" onSubmit={handleSubmit}>
      <Input
        id="coach-name"
        label="Name"
        onChange={(event) => setName(event.target.value)}
        placeholder="Coach name"
        required
        value={name}
      />
      <Input
        id="coach-username"
        label="Username"
        onChange={(event) => setUsername(event.target.value)}
        placeholder="coach.username"
        required
        value={username}
      />
      {mode === "create" ? (
        <Input
          id="coach-password"
          label="Password"
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Temporary password"
          required
          type="password"
          value={password}
        />
      ) : null}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button disabled={isSubmitting} onClick={onCancel} type="button" variant="secondary">
          Cancel
        </Button>
        <Button disabled={isSubmitting} type="submit">
          {isSubmitting ? "Saving..." : submitLabel ?? (mode === "create" ? "Create Coach" : "Save Changes")}
        </Button>
      </div>
    </form>
  );
}
