"use client";

import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { usePathname } from "next/navigation";
import { useT } from "@/lib/i18n/client";
import type { Dictionary } from "@/lib/i18n/dictionaries";

const links = [
  {
    key: "admin.overview",
    href: "/admin/overview",
  },
  {
    key: "admin.products",
    href: "/admin/products",
  },
  {
    key: "admin.orders",
    href: "/admin/orders",
  },
  {
    key: "admin.users",
    href: "/admin/users",
  },
];

const label = (t: Dictionary, key: string) => {
  const [group, item] = key.split(".") as [keyof Dictionary, string];
  return (t[group] as Record<string, string>)[item];
};

const MainNav = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLElement>) => {
  const pathName = usePathname();
  const t = useT();

  return (
    <nav
      className={cn("flex items-center space-x-4 lg:space-x-6", className)}
      {...props}
    >
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={cn(
            "text-sm font-medium transition-colors hover:text-primary",
            pathName === link.href
              ? "text-foreground"
              : "text-muted-foreground",
          )}
        >
          {label(t, link.key)}
        </Link>
      ))}
    </nav>
  );
};

export default MainNav;
