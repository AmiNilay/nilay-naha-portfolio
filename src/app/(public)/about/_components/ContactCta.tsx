import Link from "next/link";

export default function ContactCta({ email }: { email: string }) {
  return (
    <div className="mt-14 flex flex-wrap items-center justify-between gap-5 rounded-[20px] bg-primary/10 p-6 md:mt-[72px] md:p-8">
      <div className="min-w-0">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">Hiring, or building something?</h2>
        <a href={`mailto:${email}`} className="break-all text-[15px] font-semibold text-primary hover:underline underline-offset-4">
          {email}
        </a>
      </div>
      <Link
        href="/match"
        className="inline-flex min-h-[44px] items-center rounded-full bg-foreground px-[18px] text-sm font-semibold text-background transition hover:opacity-90 active:scale-[0.97] dark:bg-primary dark:text-primary-foreground"
      >
        Check job fit
      </Link>
    </div>
  );
}
