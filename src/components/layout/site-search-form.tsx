import { Search } from "lucide-react";

export function SiteSearchForm({ className = "" }: { className?: string }) {
  return (
    <form
      role="search"
      aria-label="Site search"
      action="/search/"
      className={`relative ${className}`}
    >
      <label className="sr-only" htmlFor="site-search">
        Search protection gear
      </label>
      <input
        id="site-search"
        name="q"
        type="search"
        placeholder="Search protection gear"
        className="min-h-11 w-full rounded-full border border-[var(--archive-line)] bg-white py-2 pr-12 pl-5 text-sm text-[var(--ink)] placeholder:text-[var(--graphite)]"
      />
      <button
        type="submit"
        aria-label="Submit search"
        className="absolute top-1/2 right-1.5 inline-grid size-9 -translate-y-1/2 place-items-center rounded-full bg-[var(--ultraviolet)] text-white"
      >
        <Search aria-hidden="true" size={17} />
      </button>
    </form>
  );
}
