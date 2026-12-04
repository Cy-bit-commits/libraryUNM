"use client";

import { useState, FormEvent } from "react";
import { Search } from "lucide-react";

interface SearchBarProps {
    onSearch: (query: string) => void;
}

export default function SearchBar({ onSearch }: SearchBarProps) {
    const [query, setQuery] = useState("");

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        onSearch(query.trim());
    };

    return (
        <form
            onSubmit={handleSubmit}
            role="search"
            className="my-7 flex w-full max-w-2xl items-center rounded-lg border border-navy-100 bg-white p-1.5 shadow-sm transition focus-within:border-navy-800/50 focus-within:ring-2 focus-within:ring-navy-800/10"
        >
            <Search className="ml-2.5 h-4 w-4 shrink-0 text-navy-800/55" aria-hidden="true" />
            <label className="min-w-0 flex-1">
                <span className="sr-only">Search study materials</span>
                <input
                    type="search"
                    placeholder="Search study materials..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="w-full border-0 bg-transparent px-3 py-2 text-sm text-navy-950 placeholder:text-navy-800/45 focus:outline-none"
                />
            </label>
            <button
                type="submit"
                className="shrink-0 rounded-md bg-navy-950 px-4 py-2 text-sm font-medium text-white transition hover:bg-navy-800 focus-visible:outline-white"
            >
                Search
            </button>
        </form>
    );
}
