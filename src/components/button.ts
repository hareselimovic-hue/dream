type Variant = "primary" | "quiet" | "ink";

const base =
  "inline-flex min-h-14 items-center justify-center gap-3 rounded-screen px-7 text-center text-[1.0625rem] font-semibold transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-45";

const variants: Record<Variant, string> = {
  primary: "bg-sun text-night hover:bg-sun-bright disabled:bg-sun",
  quiet:
    "border border-screen/35 text-screen hover:border-screen hover:bg-screen/10",
  ink: "bg-ink text-screen hover:bg-night-raised",
};

/** Shared by <button> and <Link>, so both look the same. */
export function button(variant: Variant = "primary", extra = ""): string {
  return `${base} ${variants[variant]} ${extra}`;
}
