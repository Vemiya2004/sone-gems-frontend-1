import { Link } from "wouter";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-xl px-6 py-20 text-center md:py-32">
      <p className="text-sm tracking-widest text-stone-600">404</p>
      <h1 className="my-5 font-serif text-4xl text-primary md:text-5xl">Page not found</h1>
      <p className="mb-8 text-stone-600">The link may have changed. Browse the collection or ask us for help finding a stone.</p>
      <div className="flex flex-wrap items-center justify-center gap-6">
        <Link href="/gems?view=all" className="bg-primary px-6 py-3 text-sm text-white">Explore gemstones</Link>
        <Link href="/contact" className="text-sm text-primary underline underline-offset-4">Contact us</Link>
      </div>
    </section>
  );
}
