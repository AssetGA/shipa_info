"use client";

import { useActionState } from "react";
import { submitPayslip } from "@/app/actions/submit-payslip";
import type { FormState } from "@/app/actions/submit-inquiry";
import { BotFields } from "@/components/BotFields";
import { PersonFields } from "@/components/PersonFields";
import type { Messages } from "@/lib/i18n/messages";

type Props = {
  formToken: string;
  labels: Pick<
    Messages,
    | "lastName"
    | "firstName"
    | "middleName"
    | "email"
    | "submit"
    | "submitting"
    | "payslipSuccess"
    | "botCheck"
  >;
};

export function PayslipForm({ labels, formToken }: Props) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    submitPayslip,
    null,
  );

  if (state?.ok) {
    return (
      <p className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-900">
        {labels.payslipSuccess}
      </p>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-4">
      <BotFields token={formToken} label={labels.botCheck} />
      <PersonFields labels={labels} />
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
