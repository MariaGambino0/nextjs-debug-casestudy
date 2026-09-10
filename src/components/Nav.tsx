import Link from "next/link";

import { Clock } from "@/components/Clock";

const LINKS = [
  { href: "/", label: "Dashboard" },
  { href: "/members", label: "Members" },
  { href: "/profile", label: "Profile" },
  { href: "/settings", label: "Settings" },
];

export function Nav() {
  return (
    <header className="border-b border-black/10 dark:border-white/15">
      <nav className="mx-auto flex max-w-4xl flex-wrap items-center gap-x-6 gap-y-2 px-6 py-4">
        <span className="font-semibold">Team&nbsp;Console</span>

        <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
          {LINKS.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="hover:underline">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <span className="ms-auto text-sm text-black/50 dark:text-white/50">
          <Clock />
        </span>
      </nav>
    </header>
  );
}
