/** Who's signed in, as the account views show them. Matches `AccountUser` from `@mp-lb/maplab-accounts`. */
export type MapLabAccountUser = {
  name: string | null;
  email: string | null;
  imageUrl: string | null;
};
