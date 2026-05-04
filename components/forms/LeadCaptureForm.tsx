import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";

export function LeadCaptureForm() {
  return (
    <Card className="p-5 sm:p-6">
      <form className="grid gap-4">
        <div>
          <h3 className="text-2xl">Start Your Transformation</h3>
          <p className="mt-2 text-sm">
            Leave your details and the coaching team will map your first step.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input id="name" label="Name" placeholder="Your name" type="text" />
          <Input id="email" label="Email" placeholder="you@example.com" type="email" />
        </div>
        <Input id="goal" label="Primary Goal" placeholder="Strength, recovery, nutrition, or performance" type="text" />
        <Button type="submit">Request Coaching Plan</Button>
      </form>
    </Card>
  );
}
