"use client";

import { useState } from "react";
import { getResources, searchResources } from "@/services/resourceService";
import { Resource } from "@/types";
import ResourceCard from "@/components/ResourceCard";
import SearchBar from "@/components/SearchBar";

interface ResourceFeedProps {
    initialResources: Resource[];
}

export default function ResourceFeed({ initialResources }: ResourceFeedProps) {
    const [resources, setResources] = useState(initialResources);
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const handleSearch = async (query: string) => {
        setLoading(true);
        setErrorMessage(null);

        const { data, error } = query
            ? await searchResources(query)
            : await getResources();

        if (error) {
            setErrorMessage("Resources could not be loaded. Please try again.");
        } else {
            setResources(data ?? []);
        }

        setLoading(false);
    };

    return (
        <section aria-labelledby="resources-heading">
            <div className="mb-5">
                <h2 id="resources-heading" className="text-xl font-semibold text-navy-950">
                    Community bookshelf
                </h2>
                <p className="mt-1 text-sm text-navy-800/65">
                    Pick a book to preview or download a study resource.
                </p>
            </div>

            <SearchBar onSearch={handleSearch} />

            {errorMessage ? (
                <div role="alert" className="rounded-xl border border-navy-100 bg-white px-6 py-10 text-center text-sm text-navy-800">
                    {errorMessage}
                </div>
            ) : loading ? (
                <div className="rounded-xl border border-navy-100 bg-white py-10 text-center text-sm text-navy-800/65">
                    Loading resources...
                </div>
            ) : resources.length === 0 ? (
                <div className="rounded-xl border border-navy-100 bg-white px-6 py-10 text-center">
                    <p className="font-medium text-navy-950">No resources found</p>
                    <p className="mt-1 text-sm text-navy-800/65">
                        Try another search or share a resource with the community.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-2 items-stretch gap-x-4 gap-y-8 rounded-xl border border-navy-100 bg-white p-4 sm:grid-cols-3 sm:gap-x-6 sm:p-6 lg:grid-cols-4">
                    {resources.map((resource) => (
                        <ResourceCard key={resource.id} resource={resource} />
                    ))}
                </div>
            )}
        </section>
    );
}
