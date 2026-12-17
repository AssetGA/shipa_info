type Props = {
  token: string;
  label: string;
  withCheckbox?: boolean;
};

export function BotFields({ token, label, withCheckbox = true }: Props) {
  return (
    <>
      <div className="hidden" aria-hidden>
        <label>
          Company
          <input name="company" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <input type="hidden" name="formToken" value={token} />
      {withCheckbox && (
        <label className="flex items-center gap-2 text-sm text-zinc-800">
          <input type="checkbox" name="human" value="yes" required />
          {label}
        </label>
      )}
    </>
  );
}
