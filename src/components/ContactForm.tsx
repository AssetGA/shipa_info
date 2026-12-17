"use client";

import { useActionState } from "react";
import { submitInquiry, type FormState } from "@/app/actions/submit-inquiry";
import { BotFields } from "@/components/BotFields";
import { PersonFields } from "@/components/PersonFields";
import type { Messages } from "@/lib/i18n/messages";

type Props = {
  formToken: string;
  defaultDepartment?: "accounting" | "hr";
  labels: Pick<
    Messages,
    | "deptAccounting"
    | "deptHr"
    | "lastName"
    | "firstName"
    | "middleName"
    | "email"
    | "phone"
    | "phoneHint"
    | "message"
    | "submit"
    | "submitting"
    | "formSuccess"
    | "botCheck"
  >;
};

export function ContactForm({
  labels,
  formToken,
  defaultDepartment,
}: Props) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    submitInquiry,
    null,
  );

  if (state?.ok) {
    return (
      <p className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-900">
        {labels.formSuccess}
      </p>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-4">
      <BotFields token={formToken} label={labels.botCheck} />
      <fieldset className="flex flex-col gap-2 sm:flex-row">
        <legend className="sr-only">{labels.deptAccounting}</legend>
        <label className="flex flex-1 cursor-pointer items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-3">
          <input
            type="radio"
            name="department"
            value="accounting"
            required
            defaultChecked={defaultDepartment !== "hr"}
          />
          {labels.deptAccounting}
        </label>
        <label className="flex flex-1 cursor-pointer items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-3">
          <input
            type="radio"
            name="department"
            value="hr"
            required
            defaultChecked={defaultDepartment === "hr"}
          />
          {labels.deptHr}
        </label>
      </fieldset>
      <PersonFields labels={labels} />
      <label className="block text-sm font-medium text-zinc-800">
        {labels.phone}{" "}
        <span className="font-normal text-zinc-500">({labels.phoneHint})</span>
        <input
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          maxLength={20}
          placeholder="+7 700 000 00 00"
          className="mt-1 w-full rounded-xl border border-zinc-200 bg-white px-3 py-3 text-base text-zinc-900 outline-none ring-sky-500 focus:ring-2"
        />
      </label>
      <label className="block text-sm font-medium text-zinc-800">
        {labels.message}
        <textarea
          name="message"
          required
          minLength={10}
          maxLength={2000}
          rows={6}
          className="mt-1 w-full rounded-xl border border-zinc-200 bg-white px-3 py-3 text-base text-zinc-900 outline-none ring-sky-500 focus:ring-2"
        />
      </label>
      {state && !state.ok && (
        <p className="text-sm text-red-700">{state.error}</p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-12 items-center justify-center rounded-xl bg-zinc-900 px-6 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:opacity-60"
      >
        {pending ? labels.submitting : labels.submit}
      </button>
    </form>
  );
}
