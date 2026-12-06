import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-8 px-6 py-24">
      <div className="space-y-4">
        <p className="text-sm font-medium tracking-widest text-primary uppercase">GroundOps</p>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          The open-source operating system for developer communities.
        </h1>
        <p className="text-lg text-muted-foreground">
          Community CRM, events, QR check-in, programs, partnerships, analytics and impact reporting in one
          self-hostable workspace.
        </p>
      </div>
      <div className="flex gap-3">
        <Button asChild size="lg">
          <Link href="/sign-up">Get started</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/sign-in">Sign in</Link>
        </Button>
        <Button asChild size="lg" variant="ghost">
          <a href="https://github.com/Khaleelullahh/groundops">View on GitHub</a>
        </Button>
      </div>
    </main>
  );
}
