import Link from "next/link";

export default function Forbidden() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-3 px-4 py-24 text-center">
      <h1 className="text-2xl font-semibold">Access denied</h1>
      <p className="text-sm text-muted-foreground">
        Your role doesn&apos;t include permission to view this page.
      </p>
      <Link href="/dashboard" className="text-sm underline">
        Go to your dashboard
      </Link>
    </main>
  );
}
