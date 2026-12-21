"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { ChevronDown, LogOut, Settings, User } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

type UserMenuProps = {
  email: string
  fullname?: string
}

function getInitials(fullname?: string, email?: string) {
  const source = fullname?.trim() || email || "?"
  const parts = source.split(/\s+/).filter(Boolean)
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
  return source.slice(0, 2).toUpperCase()
}

export function UserMenu({ email, fullname }: UserMenuProps) {
  const router = useRouter()

  async function handleLogout() {
    await fetch("/api/logout", { method: "POST" })
    router.push("/features/auth/pages/login")
    router.refresh()
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="ml-auto cursor-pointer flex items-center gap-2 rounded-lg px-2 py-1.5 outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
        <Avatar className="size-8">
          <AvatarFallback className="bg-primary/10 text-xs font-medium text-primary">
            {getInitials(fullname, email)}
          </AvatarFallback>
        </Avatar>
        <div className="hidden text-left leading-tight sm:block">
          {fullname && (
            <p className="text-sm font-medium">{fullname}</p>
          )}
          <p className="text-xs text-muted-foreground">{email}</p>
        </div>
        <ChevronDown className="size-4 text-muted-foreground" />
      </DropdownMenuTrigger>

     <DropdownMenuContent align="end" className="w-56">
  <DropdownMenuGroup>
    <DropdownMenuLabel className="font-normal">
      <p className="truncate text-sm font-medium">{fullname ?? "Account"}</p>
      <p className="truncate text-xs text-muted-foreground">{email}</p>
    </DropdownMenuLabel>
  </DropdownMenuGroup>
  <DropdownMenuSeparator />
  <DropdownMenuItem className='cursor-pointer' render={<Link href="/dashboard/settings" />}>
    <User className="size-4" />
    Add Member
  </DropdownMenuItem>
  <DropdownMenuItem className='cursor-pointer' render={<Link href="/dashboard/settings" />}>
    <Settings className="size-4" />
    Settings
  </DropdownMenuItem>
  <DropdownMenuSeparator />
</DropdownMenuContent>
    </DropdownMenu>
  )
}