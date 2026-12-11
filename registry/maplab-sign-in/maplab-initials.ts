import type { MapLabAccountUser } from "./maplab-account-user";

/** Up to two initials for an avatar, from the name or else the email. */
export function maplabInitials(user: MapLabAccountUser) {
  const source = user.name ?? user.email ?? "?";
  const words = source.split(/[\s@._-]+/).filter(Boolean);

  return words
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");
}
