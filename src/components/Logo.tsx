import Link from "next/link";

export default function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`inline-flex items-baseline font-display text-2xl italic tracking-tight ${className}`}>
      my decanti<span className="ml-0.5 inline-block h-1.5 w-1.5 rounded-full bg-amber" aria-hidden />
    </Link>
  );
}
