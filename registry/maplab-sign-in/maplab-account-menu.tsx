import type { ReactNode } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import type { MapLabAccountUser } from "./maplab-account-user";
import { maplabInitials } from "./maplab-initials";

type MapLabAccountMenuProps = {
  user: MapLabAccountUser;
  onSignOut: () => void;
  /** Where to manage the MAP Lab account. Leave out to hide the item. */
  manageUrl?: string;
  /** The product's own items, between the account and signing out. */
  children?: ReactNode;
  className?: string;
};

/**
 * The signed-in person's avatar, opening their account and sign out.
 * Works with both the Radix and Base UI styles of the dropdown menu.
 */
export function MapLabAccountMenu({
  user,
  onSignOut,
  manageUrl,
  children,
  className,
}: MapLabAccountMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Account"
        className={cn("rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring", className)}
      >
        <Avatar className="size-8">
          {user.imageUrl ? <AvatarImage src={user.imageUrl} alt="" /> : null}
          <AvatarFallback className="text-xs">{maplabInitials(user)}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="flex flex-col gap-0.5 font-normal">
          <span className="truncate text-sm font-medium">{user.name ?? user.email}</span>
          {user.name && user.email ? (
            <span className="truncate text-xs text-muted-foreground">{user.email}</span>
          ) : null}
          <span className="text-xs text-muted-foreground">MAP Lab account</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {manageUrl ? (
          <DropdownMenuItem
            onClick={() => window.open(manageUrl, "_blank", "noopener")}
          >
            Manage account
          </DropdownMenuItem>
        ) : null}
        {children}
        {manageUrl || children ? <DropdownMenuSeparator /> : null}
        <DropdownMenuItem onClick={onSignOut}>Sign out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
