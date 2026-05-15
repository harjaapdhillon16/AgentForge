import { Bot, Plus, Store } from "lucide-react";
import Link from "next/link";
import { WalletButton } from "@/components/wallet-button";
import { ButtonLink } from "@/components/ui/button";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 text-base font-semibold text-zinc-950">
          <span className="flex size-9 items-center justify-center rounded-md bg-zinc-950 text-white">
            <Bot size={18} />
          </span>
          AgentForge
        </Link>
        <nav className="hidden items-center gap-1 md:flex">
          <Link className="rounded-md px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100" href="/marketplace">
            Marketplace
          </Link>
          <Link className="rounded-md px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100" href="/dashboard">
            Buyer
          </Link>
          <Link className="rounded-md px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100" href="/creator">
            Creator
          </Link>
          <Link className="rounded-md px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100" href="/wallet">
            Wallet
          </Link>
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
    </header>
  );
}
