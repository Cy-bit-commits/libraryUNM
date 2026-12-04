import { getResources } from "@/services/resourceService";
import ResourceFeed from "@/components/ResourceFeed";
import Link from "next/link";
import { ArrowRight, BookOpen, Upload } from "lucide-react";

// Forces Next.js to fetch fresh database data on every request
export const dynamic = "force-dynamic";

export default async function Home() {
  const { data: resources, error } = await getResources();

  if (error) {
    console.error("Failed to load resources:", error);
  }

  return (
    <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
      <section className="mb-9 rounded-2xl bg-navy-950 px-6 py-8 text-white sm:px-10 sm:py-10">
        <div className="max-w-2xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 px-3 py-1 text-xs font-medium text-white/85">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            UNM student resource sharing
          </div>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Learn better, together.
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-white/75 sm:text-base">
            Find useful study materials shared by the UNM community, or add a resource that helped you.
          </p>
          <Link
            href="/upload"
            className="mt-6 inline-flex items-center gap-2 rounded-md bg-white px-4 py-2.5 text-sm font-semibold text-navy-950 transition hover:bg-navy-50"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            Share a resource
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <ResourceFeed initialResources={resources ?? []} />
    </main>
  );
}
