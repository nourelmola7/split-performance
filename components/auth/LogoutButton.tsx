"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/Button";

export function LogoutButton() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleLogout() {
    setIsSubmitting(true);

    try {
      await fetch("/api/auth/logout", {
        method: "POST"
      });
    } finally {
      router.replace("/auth/login");
      router.refresh();
      setIsSubmitting(false);
    }
  }

  return (
    <Button disabled={isSubmitting} onClick={() => void handleLogout()} variant="secondary">
      {isSubmitting ? "Logging out..." : "Logout"}
    </Button>
  );
}
