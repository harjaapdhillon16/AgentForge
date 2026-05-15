import { BarChart3, Bot, LayoutDashboard, Plus, Store, WalletCards } from "lucide-react";
import Link from "next/link";
import { WalletButton } from "@/components/wallet-button";
import { ButtonLink } from "@/components/ui/button";

const navItems = [
  { href: "/marketplace", label: "Marketplace", icon: Store },
  { href: "/dashboard", label: "Buyer", icon: LayoutDashboard },
  { href: "/creator", label: "Creator", icon: BarChart3 },
  { href: "/wallet", label: "Wallet", icon: WalletCards },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 text-base font-semibold text-zinc-950">
          <span className="flex size-9 items-center justify-center rounded-md bg-zinc-950 text-white shadow-sm">
            <Bot size={18} />
          </span>
          <span className="hidden sm:inline">AgentForge</span>
        </Link>
        <nav className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-zinc-700 transition hover:bg-stone-100 hover:text-zinc-950"
              href={item.href}
            >
              <item.icon size={15} />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <ButtonLink href="/marketplace" variant="secondary" className="hidden sm:inline-flex">
            <Store size={16} />
            Browse
          </ButtonLink>
          <ButtonLink href="/creator/new" className="hidden sm:inline-flex">
            <Plus size={16} />
            Create
          </ButtonLink>
          <WalletButton />
        </div>
      </div>
      <nav className="scrollbar-soft flex gap-2 overflow-x-auto border-t border-stone-100 px-4 py-2 md:hidden">
        {navItems.map((item) => (
          <Link
            key={item.href}
            className="inline-flex h-9 shrink-0 items-center gap-2 rounded-md border border-stone-200 bg-white px-3 text-sm font-medium text-zinc-700"
            href={item.href}
          >
            <item.icon size={15} />
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
