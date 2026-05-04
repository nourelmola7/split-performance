"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";

import { SelectField } from "@/components/admin/SelectField";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { submitLead } from "@/lib/marketing/api";
import type { LeadFormValues, SubmittedLead } from "@/lib/marketing/types";

const serviceOptions = [
  "Strength & Conditioning",
  "Functional Training",
  "Rehabilitation",
  "Nutrition",
  "Physiotherapy",
  "Mental Training"
];

const initialValues: LeadFormValues = {
  age: "",
  injury: "",
  name: "",
  nearestCompetition: "",
  notes: "",
  phone: "",
  selectedService: serviceOptions[0],
  sportType: ""
};

export function LeadForm() {
  const [formValues, setFormValues] = useState<LeadFormValues>(initialValues);
  const [submittedLeads, setSubmittedLeads] = useState<SubmittedLead[]>([]);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = event.target;
    setFormValues((currentValues) => ({ ...currentValues, [name]: value }));
  }

  function handleServiceChange(event: ChangeEvent<HTMLSelectElement>) {
    setFormValues((currentValues) => ({
      ...currentValues,
      selectedService: event.target.value
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const nextLead = await submitLead(formValues);

      setSubmittedLeads((currentLeads) => [nextLead, ...currentLeads]);
      setSuccessMessage(
        `${nextLead.name}, your request has been captured for ${nextLead.selectedService}.`
      );
      setFormValues(initialValues);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to submit your request right now."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const completedSubmissions = submittedLeads.length;

  return (
    <Card className="landing-panel overflow-hidden border-brand-orange/20 p-5 sm:p-6">
      <div className="grid gap-6">
        <div className="grid gap-3">
          <div className="landing-kicker">
            Lead Intake
          </div>
          <div>
            <h3 className="text-3xl sm:text-[2rem]">Start your next performance block.</h3>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-white/62">
              Share your current situation and we will route the request into the right
              coaching service.
            </p>
          </div>
        </div>

        {successMessage ? (
          <div className="rounded-md border border-brand-orange/35 bg-brand-orange/10 p-4">
            <div className="text-sm font-black uppercase tracking-[0.18em] text-brand-orange">
              Request Received
            </div>
            <p className="mt-2 text-sm leading-6 text-white/72">{successMessage}</p>
          </div>
        ) : null}

        {errorMessage ? (
          <div className="rounded-md border border-red-500/35 bg-red-500/10 p-4">
            <div className="text-sm font-black uppercase tracking-[0.18em] text-red-300">
              Submission Failed
            </div>
            <p className="mt-2 text-sm leading-6 text-white/72">{errorMessage}</p>
          </div>
        ) : null}

        <form className="grid gap-4" onSubmit={handleSubmit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="lead-name"
              label="Name"
              name="name"
              onChange={handleChange}
              placeholder="Athlete name"
              required
              value={formValues.name}
            />
            <Input
              id="lead-age"
              label="Age"
              min="10"
              name="age"
              onChange={handleChange}
              placeholder="22"
              required
              type="number"
              value={formValues.age}
            />
            <Input
              id="lead-phone"
              label="Phone (WhatsApp)"
              name="phone"
              onChange={handleChange}
              placeholder="+20 100 000 0000"
              required
              type="tel"
              value={formValues.phone}
            />
            <Input
              id="lead-sport"
              label="Sport Type"
              name="sportType"
              onChange={handleChange}
              placeholder="Sprint, football, combat, CrossFit"
              required
              value={formValues.sportType}
            />
            <Input
              id="lead-competition"
              label="Nearest Competition"
              name="nearestCompetition"
              onChange={handleChange}
              placeholder="National championship in 8 weeks"
              required
              value={formValues.nearestCompetition}
            />
            <Input
              id="lead-injury"
              label="Injury"
              name="injury"
              onChange={handleChange}
              placeholder="Hamstring tightness / none"
              required
              value={formValues.injury}
            />
          </div>

          <SelectField
            id="lead-service"
            label="Select Service"
            onChange={handleServiceChange}
            options={serviceOptions.map((service) => ({
              label: service,
              value: service
            }))}
            required
            value={formValues.selectedService}
          />

          <label className="block" htmlFor="lead-notes">
            <span className="mb-2 block text-sm font-semibold text-white">Notes</span>
            <textarea
              className="input min-h-32 resize-none"
              id="lead-notes"
              name="notes"
              onChange={handleChange}
              placeholder="Goals, limitations, schedule, current performance level"
              required
              value={formValues.notes}
            />
          </label>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-sm text-white/60">
              Requests captured this session:{" "}
              <span className="font-black text-brand-orange">{completedSubmissions}</span>
            </div>
            <Button disabled={isSubmitting} type="submit">
              {isSubmitting ? "Submitting..." : "Submit Performance Request"}
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/10 pt-4 text-xs text-white/58">
            <span>We typically respond within 24 hours.</span>
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-brand-orange" />
              100% Confidential
            </span>
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-brand-orange" />
              No Spam
            </span>
          </div>
        </form>
      </div>
    </Card>
  );
}
