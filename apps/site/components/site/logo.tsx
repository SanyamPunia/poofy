import Link from "next/link";
import { NAME } from "@/lib/constants";
import { LogoMark } from "./marks";

export function Logo() {
  return (
    <Link
      href="/"
      className="focus-ring -mx-2 inline-flex items-center gap-1.5 rounded-full px-2 py-1 font-display text-title font-semibold transition-all duration-200 active:scale-[0.98]"
    >
      <LogoMark className="size-7 -rotate-6" />
      {NAME}
    </Link>
  );
}
