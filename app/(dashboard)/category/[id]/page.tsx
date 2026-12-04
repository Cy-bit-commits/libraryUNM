import Link from "next/link";
import { notFound } from "next/navigation";
import ResourceCard from "@/components/ResourceCard";
import { getCategory, getResourcesByCategory } from "@/services/resourceService";

export default async function CategoryPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    const categoryId = Number(id);

    if (!Number.isInteger(categoryId) || categoryId < 1) {
        notFound();
    }

    const [{ data: category, error: categoryError }, { data: resources, error: resourcesError }] =
        await Promise.all([
            getCategory(categoryId),
            getResourcesByCategory(categoryId),
        ]);

    if (categoryError || resourcesError) {
        return (
            <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
                <div role="alert" className="rounded-xl border border-navy-100 bg-white p-8 text-center text-navy-800">
                    This category could not be loaded. Please try again later.
                </div>
            </main>
        );
    }

    if (!category) {
        notFound();
    }

    return (
        <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
            <Link
                href="/"
                className="text-sm font-medium text-navy-800 hover:text-navy-950"
            >
                Back to resources
            </Link>

            <header className="mb-8 mt-5 border-b border-navy-100 pb-6">
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-navy-800/65">
                    Topic tag
                </p>
                <h1 className="mt-2 text-3xl font-semibold tracking-tight text-navy-950">
                    {category.name}
                </h1>
                <p className="mt-2 text-sm text-navy-800/65">
                    Study resources tagged with #{category.name}.
                </p>
            </header>

            {!resources || resources.length === 0 ? (
                <div className="rounded-xl border border-navy-100 bg-white px-6 py-10 text-center">
                    <p className="font-medium text-navy-950">No resources here yet</p>
                    <p className="mt-1 text-sm text-navy-800/65">
                        Check back later or browse all resources.
                    </p>
                    <Link
                        href="/"
                        className="mt-4 inline-flex text-sm font-semibold text-navy-950 underline underline-offset-4"
                    >
                        Browse all resources
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-2 items-stretch gap-x-4 gap-y-8 rounded-xl border border-navy-100 bg-white p-4 sm:grid-cols-3 sm:gap-x-6 sm:p-6 lg:grid-cols-4">
                    {resources.map((resource) => (
                        <ResourceCard key={resource.id} resource={resource} />
                    ))}
                </div>
            )}
        </main>
    );
}