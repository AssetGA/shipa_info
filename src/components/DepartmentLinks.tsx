import Link from "next/link";
import type { Messages } from "@/lib/i18n/messages";

type Props = {
  labels: Pick<Messages, "deptAccounting" | "deptHr">;
  className: string;
};

export function DepartmentLinks({ labels, className }: Props) {
  return (
    <>
      <Link href="/contact?department=accounting" className={className}>
        {labels.deptAccounting}
      </Link>
      <Link href="/contact?department=hr" className={className}>
        {labels.deptHr}
      </Link>
    </>
  );
}
