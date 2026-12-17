import type { Messages } from "@/lib/i18n/messages";

type Props = {
  labels: Pick<Messages, "lastName" | "firstName" | "middleName" | "email">;
  lockedEmail?: string;
};

const inputClass =
  "mt-1 w-full rounded-xl border border-zinc-200 bg-white px-3 py-3 text-base text-zinc-900 outline-none ring-sky-500 focus:ring-2";

export function PersonFields({ labels, lockedEmail }: Props) {
  return (
    <>
      <label className="block text-sm font-medium text-zinc-800">
        {labels.lastName}
        <input
          name="lastName"
          required
          autoComplete="family-name"
          maxLength={80}
          className={inputClass}
        />
      </label>
      <label className="block text-sm font-medium text-zinc-800">
        {labels.firstName}
        <input
          name="firstName"
          required
          autoComplete="given-name"
          maxLength={80}
          className={inputClass}
        />
      </label>
      <label className="block text-sm font-medium text-zinc-800">
        {labels.middleName}
        <input
          name="middleName"
          required
          autoComplete="additional-name"
          maxLength={80}
          className={inputClass}
        />
      </label>
      {lockedEmail ? (
        <p className="text-sm text-zinc-700">
          {labels.email}: <span className="font-medium">{lockedEmail}</span>
          <input type="hidden" name="email" value={lockedEmail} />
        </p>
      ) : (
        <label className="block text-sm font-medium text-zinc-800">
          {labels.email}
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            maxLength={200}
            className={inputClass}
          />
        </label>
      )}
    </>
  );
}
