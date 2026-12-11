import { DocsPage } from "fumadocs-ui/layouts/docs/page";

import { CodeLine } from "@/components/code-line";
import { MapLabSignInDemo } from "@/components/maplab-sign-in-demo";
import { PageHeader } from "@/components/page-header";

export default function MapLabSignInPage() {
  return (
    <DocsPage footer={{ enabled: false }} tableOfContent={{ enabled: false }}>
      <div className="flex flex-col gap-6">
        <PageHeader
          title="MAP Lab Sign-in"
          description="The sign-in button, signed-out page and account menu every MAP Lab product shows. They only render: wire them to useMapLabAccount from @mp-lb/maplab-accounts, which signs in and keeps the tokens."
          install="pnpm dlx shadcn@latest add https://shad.mp-lb.dev/r/maplab-sign-in.json"
        />
        <MapLabSignInDemo />
        <p className="text-sm text-muted-foreground">
          In a product, pass the account hook&apos;s state and actions:
        </p>
        <CodeLine>{`const { state, user, signIn, signOut } = useMapLabAccount();`}</CodeLine>
        <CodeLine>{`user ? <MapLabAccountMenu user={user} onSignOut={signOut} /> : <MapLabSignedOut product="Forum" onSignIn={() => signIn()} />`}</CodeLine>
      </div>
    </DocsPage>
  );
}
