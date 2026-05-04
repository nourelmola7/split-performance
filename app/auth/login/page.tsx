import type { Metadata } from "next";

import { BrandMark } from "@/components/layout/BrandMark";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { LoginForm } from "@/components/forms/LoginForm";
import { Card } from "@/components/ui/Card";

export const metadata: Metadata = {
  title: "Login"
};

export default function LoginPage() {
  return (
    <section className="section-shell grid min-h-[calc(100svh-4rem)] items-center gap-8 py-12 lg:grid-cols-[0.9fr_1fr]">
      <div className="hidden min-h-[34rem] flex-col justify-between border-r border-white/10 pr-10 lg:flex">
        <BrandMark />
        <div>
          <BrandLogo className="mb-6" priority size="lg" />
          <h1 className="max-w-xl text-5xl leading-none">
            Train with intent. Track what matters.
          </h1>
          <p className="mt-5 max-w-lg leading-7">
            Role-based access for administrators, coaches, and players in one performance platform.
          </p>
        </div>
        <div className="text-sm font-bold text-brand-orange">Split Performance Auth MVP</div>
      </div>

      <div className="mx-auto w-full max-w-md">
        <Card className="p-5 sm:p-6">
          <div className="mb-6">
            <div className="text-sm font-bold text-brand-orange">Member Access</div>
            <h2 className="mt-3 text-3xl">Sign in</h2>
            <p className="mt-3 text-sm">
              Enter your Split Performance account credentials to access your dashboard.
            </p>
          </div>
          <LoginForm />
        </Card>
      </div>
    </section>
  );
}
