"use client";

import { useState, useEffect, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getOrCreateCategory, uploadResource } from "@/services/resourceService";
import { getOrCreateGuestUser } from "@/services/authService";
import { supabase } from "@/lib/supabaseClient";
import { Category } from "@/types";
import { Loader2, CheckCircle2, UploadCloud, Plus, X } from "lucide-react";

const MAX_TAGS = 5;

export default function UploadPage() {
    const router = useRouter();
    const [file, setFile] = useState<File | null>(null);
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [categoryName, setCategoryName] = useState("");
    const [selectedTags, setSelectedTags] = useState<string[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(false);
    const [statusMessage, setStatusMessage] = useState<string>("");
    const [isSuccess, setIsSuccess] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    useEffect(() => {
        async function prepareUploadPage() {
            const { data, error } = await supabase.from("categories").select("*");
            if (error) {
                setErrorMsg(`Could not load categories: ${error.message}`);
                return;
            }
            if (data) setCategories(data);
        }

        prepareUploadPage();
    }, []);

    const addTag = () => {
        const tag = categoryName.trim().replace(/^#+/, '').replace(/\s+/g, ' ');
        if (!tag) return;

        if (selectedTags.some((selected) => selected.toLocaleLowerCase() === tag.toLocaleLowerCase())) {
            setCategoryName("");
            return;
        }

        if (selectedTags.length >= MAX_TAGS) {
            setErrorMsg(`You can add up to ${MAX_TAGS} tags per resource.`);
            return;
        }

        setSelectedTags((currentTags) => [...currentTags, tag]);
        setCategoryName("");
        setErrorMsg(null);
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();

        if (!file || selectedTags.length === 0) {
            setErrorMsg("Please select a file and add at least one category tag.");
            return;
        }

        setLoading(true);
        setIsSuccess(false);
        setErrorMsg(null);

        const { data: user, error: authError } = await getOrCreateGuestUser();
        if (authError || !user) {
            setErrorMsg(
                authError?.message ??
                    "Could not start a guest session. Please try again.",
            );
            setLoading(false);
            return;
        }

        const categoryResults = await Promise.all(
            selectedTags.map((tag) => getOrCreateCategory(tag)),
        );
        const categoryError = categoryResults.find((result) => result.error)?.error;
        const categoryIds = categoryResults.flatMap((result) =>
            result.data ? [result.data.id] : [],
        );

        if (categoryError || categoryIds.length !== selectedTags.length) {
            setErrorMsg(categoryError?.message ?? "Could not save all category tags. Please try again.");
            setLoading(false);
            return;
        }

        const { error } = await uploadResource({
            file,
            title,
            description,
            categoryIds,
            userId: user.id,
            onStatusUpdate: (msg) => setStatusMessage(msg),
        });

        if (error) {
            setErrorMsg(error.message);
            setLoading(false);
        } else {
            setIsSuccess(true);
            setTimeout(() => {
                router.refresh();
                router.push("/");
            }, 1200);
        }
    };

    return (
        <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
        <div className="relative mx-auto max-w-2xl rounded-2xl border border-navy-100 bg-white p-6 sm:p-9">
            {/* Real-Time Loading Screen Modal Overlay */}
            {loading && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/70 p-4">
                <div className="flex w-full max-w-sm flex-col items-center rounded-xl bg-white p-8 text-center shadow-xl">
                    {isSuccess ? (
                    <>
                        <CheckCircle2 className="mb-4 h-14 w-14 text-navy-800" />
                        <h3 className="text-xl font-semibold text-navy-950">Upload complete</h3>
                        <p className="mt-2 text-sm text-navy-800/70">{statusMessage}</p>
                    </>
                    ) : (
                    <>
                        <div className="relative mb-4 flex items-center justify-center">
                        <Loader2 className="h-14 w-14 animate-spin text-navy-800" />
                        <UploadCloud className="absolute h-6 w-6 text-navy-800" />
                        </div>
                        <h3 className="text-lg font-semibold text-navy-950">
                            Uploading Resource
                        </h3>
                        <p className="mt-2 text-sm font-medium text-navy-800/70">
                        {statusMessage || "Preparing file..."}
                        </p>
                    </>
                    )}
                </div>
                </div>
            )}

            <Link href="/" className="text-sm font-medium text-navy-800 hover:text-navy-950">
                ← Back to resources
            </Link>
            <div className="mb-6 mt-5">
                <h1 className="text-2xl font-semibold tracking-tight text-navy-950">
                    Upload a resource
                </h1>
                <p className="mt-1 text-sm text-navy-800/65">
                    Share a study document with the UNM community.
                </p>
            </div>

            {errorMsg && (
                <div role="alert" className="mb-5 rounded-md border border-navy-800/20 bg-navy-50 p-3 text-sm text-navy-950">
                {errorMsg}
            </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                <label className="block text-sm font-medium text-navy-950">
                    Document Title
                </label>
                <input
                    type="text"
                    required
                    placeholder="e.g., CS101 Final Reviewer"
                    className="w-full rounded-md border border-navy-100 bg-white px-3 py-2.5 text-sm text-navy-950 placeholder:text-navy-800/45 focus:border-navy-800 focus:outline-none"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                />
                </div>

                <div className="space-y-1.5">
                <label className="block text-sm font-medium text-navy-950">
                    Category tags
                </label>
                <div className="flex gap-2">
                    <input
                        type="text"
                        list="category-suggestions"
                        maxLength={80}
                        placeholder="Add a subject, course, or department"
                        className="min-w-0 flex-1 rounded-md border border-navy-100 bg-white px-3 py-2.5 text-sm text-navy-950 placeholder:text-navy-800/45 focus:border-navy-800 focus:outline-none"
                        value={categoryName}
                        onChange={(e) => setCategoryName(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") {
                                e.preventDefault();
                                addTag();
                            }
                        }}
                    />
                    <button
                        type="button"
                        onClick={addTag}
                        disabled={!categoryName.trim() || selectedTags.length >= MAX_TAGS}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-navy-950 px-3 py-2 text-sm font-medium text-white transition hover:bg-navy-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        Add
                    </button>
                </div>
                <datalist id="category-suggestions">
                    {categories.map((cat) => (
                    <option key={cat.id} value={cat.name} />
                    ))}
                </datalist>
                {selectedTags.length > 0 && (
                    <ul className="flex flex-wrap gap-2 pt-1" aria-label="Selected tags">
                        {selectedTags.map((tag) => (
                            <li key={tag}>
                                <span className="inline-flex items-center gap-1 rounded-md bg-navy-50 py-1 pl-2.5 pr-1 text-xs font-medium text-navy-800">
                                    #{tag}
                                    <button
                                        type="button"
                                        aria-label={`Remove ${tag} tag`}
                                        onClick={() => setSelectedTags((currentTags) => currentTags.filter((current) => current !== tag))}
                                        className="rounded p-1 transition hover:bg-navy-100 hover:text-navy-950"
                                    >
                                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                                    </button>
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
                <p className="text-xs leading-5 text-navy-800/60">
                    Choose a suggestion or add your own. Add up to {MAX_TAGS} tags.
                </p>
                </div>

                <div className="space-y-1.5">
                <label className="block text-sm font-medium text-navy-950">
                    Description
                </label>
                <textarea
                    rows={3}
                    placeholder="Brief details about this resource..."
                    className="w-full resize-y rounded-md border border-navy-100 bg-white px-3 py-2.5 text-sm text-navy-950 placeholder:text-navy-800/45 focus:border-navy-800 focus:outline-none"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                />
                </div>

                <div className="space-y-1.5">
                <label className="block text-sm font-medium text-navy-950">
                    File (PDF, Doc, Image)
                </label>
                <input
                    type="file"
                    required
                    className="w-full rounded-md border border-navy-100 bg-white p-2 text-sm text-navy-800 file:mr-3 file:rounded file:border-0 file:bg-navy-50 file:px-3 file:py-1.5 file:font-medium file:text-navy-950 hover:file:bg-navy-100"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                />
                </div>

                <button
                type="submit"
                disabled={loading}
                className="w-full rounded-md bg-navy-950 py-3 text-sm font-semibold text-white transition hover:bg-navy-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                Publish Resource
                </button>
            </form>
            </div>
            </main>
        );
}
