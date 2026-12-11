"use client";

import { useState } from "react";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { MapLabAccountMenu } from "../../../registry/maplab-sign-in/maplab-account-menu";
import { MapLabSignedOut } from "../../../registry/maplab-sign-in/maplab-signed-out";

const user = { name: "Ada Lovelace", email: "ada@example.com", imageUrl: null };

export function MapLabSignInDemo() {
  const [signedIn, setSignedIn] = useState(false);

  return (
    <div className="rounded-lg border">
      {signedIn ? (
        <div className="flex min-h-64 flex-col">
          <header className="flex items-center justify-between border-b px-4 py-2">
            <span className="text-sm font-medium">Example product</span>
            <MapLabAccountMenu
              user={user}
              manageUrl="https://mp-lb.dev"
              onSignOut={() => setSignedIn(false)}
            >
              <DropdownMenuItem>Settings</DropdownMenuItem>
            </MapLabAccountMenu>
          </header>
          <div className="grid flex-1 place-items-center text-sm text-muted-foreground">
            Signed in. Open the account menu to sign out.
          </div>
        </div>
      ) : (
        <MapLabSignedOut
          className="min-h-64"
          product="Example product"
          description="Sign in to see your work."
          onSignIn={() => setSignedIn(true)}
        />
      )}
    </div>
  );
}
