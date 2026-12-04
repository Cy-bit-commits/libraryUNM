"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { Resource } from "@/types";
import { Download, FileText, Calendar, Eye, X, BookOpen } from "lucide-react";

interface ResourceCardProps {
    resource: Resource;
}

export default function ResourceCard({ resource }: ResourceCardProps) {
    const previewDialog = useRef<HTMLDialogElement>(null);
    const storedFileType = resource.file_type?.toLowerCase().split(";")[0];
    const fileExtension = (
        storedFileType?.split("/").pop() ||
        resource.file_url.split(/[?#]/)[0].split(".").pop() ||
        ""
    ).toLowerCase();
    const isPdf = fileExtension === "pdf";
    const isImage = ["avif", "bmp", "gif", "jpg", "jpeg", "png", "svg", "webp"].includes(
        fileExtension,
    );
    const canPreview = isPdf || isImage;
    const categoryTags = [
        ...(resource.categories ? [resource.categories] : []),
        ...(resource.resource_categories ?? [])
            .map((link) => link.category)
            .filter((category): category is NonNullable<typeof category> => Boolean(category)),
    ].filter(
        (category, index, tags) =>
            tags.findIndex((tag) => tag.id === category.id) === index,
    );
    const coverStyles = [
        "bg-navy-950",
        "bg-navy-900",
        "bg-navy-800",
    ];
    const coverStyle = coverStyles[
        Math.abs(resource.category_id) % coverStyles.length
    ];

    return (
        <article className="flex h-full flex-col border-b-[10px] border-navy-900 pb-1">
            <div className={`relative flex h-64 flex-col overflow-hidden rounded-r-md rounded-l-sm p-5 text-white shadow-[inset_5px_0_0_rgba(255,255,255,0.12),4px_5px_10px_rgba(11,31,58,0.18)] transition-transform duration-200 hover:-translate-y-1 ${coverStyle}`}>
                <div className="absolute inset-y-0 left-0 w-2 border-r border-white/10 bg-navy-950/25" />
                <div className="flex items-center justify-between border-b border-white/20 pb-3 pl-2">
                    <BookOpen className="h-5 w-5 text-white/85" aria-hidden="true" />
                    <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-white/65">
                        UNM Library
                    </span>
                </div>
                <div className="flex flex-1 flex-col justify-center border-b border-white/20 py-4 pl-2">
                    <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.18em] text-white/65">
                        Study resource
                    </p>
                    <h3 className="line-clamp-4 break-words text-xl font-semibold leading-snug tracking-tight">
                        {resource.title}
                    </h3>
                </div>
                <div className="flex items-end justify-between pl-2 pt-3">
                    <span className="text-xs text-white/70">
                        {resource.file_type?.toUpperCase() || "DOCUMENT"}
                    </span>
                    <FileText className="h-5 w-5 text-white/70" aria-hidden="true" />
                </div>
            </div>

            <div className="flex flex-1 flex-col bg-white px-3 pb-3 pt-4">
                {categoryTags.length > 0 && (
                    <div className="mb-3 flex flex-wrap gap-1.5" aria-label="Resource tags">
                        {categoryTags.map((tag) => (
                            <Link
                                key={tag.id}
                                href={`/category/${tag.id}`}
                                className="rounded-md bg-navy-50 px-2 py-1 text-xs font-medium text-navy-800 transition hover:bg-navy-100"
                            >
                                #{tag.name}
                            </Link>
                        ))}
                    </div>
                )}

                {resource.description && (
                    <p className="mb-3 line-clamp-2 text-sm leading-5 text-navy-800/75">
                        {resource.description}
                    </p>
                )}

                <div className="mt-auto flex items-center justify-between border-t border-navy-100 pt-3 text-xs text-navy-800/65">
                    <div className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{new Date(resource.created_at).toLocaleDateString()}</span>
                    </div>
                    <div className="flex gap-1.5">
                        {canPreview && (
                            <button
                                type="button"
                                onClick={() => previewDialog.current?.showModal()}
                                aria-label={`Preview ${resource.title}`}
                                title="Preview"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-navy-100 text-navy-950 transition hover:bg-navy-50"
                            >
                                <Eye className="h-4 w-4" aria-hidden="true" />
                            </button>
                        )}
                        <a
                            href={resource.file_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Download ${resource.title}`}
                            title="Download"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-navy-950 text-white transition hover:bg-navy-800"
                        >
                            <Download className="h-4 w-4" aria-hidden="true" />
                        </a>
                    </div>
                </div>
            </div>

            {canPreview && (
                <dialog
                    ref={previewDialog}
                    aria-labelledby={`preview-title-${resource.id}`}
                    className="m-auto w-[calc(100%-2rem)] max-w-5xl rounded-xl border border-navy-100 bg-white p-0 text-navy-950 shadow-2xl backdrop:bg-navy-950/75"
                >
                    <div className="flex items-center justify-between gap-4 border-b border-navy-100 px-4 py-3 sm:px-5">
                        <div className="min-w-0">
                            <h2
                                id={`preview-title-${resource.id}`}
                                className="truncate font-semibold"
                            >
                                {resource.title}
                            </h2>
                            <p className="text-xs uppercase text-navy-800/60">
                                {fileExtension} preview
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => previewDialog.current?.close()}
                            aria-label="Close preview"
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-navy-800 transition hover:bg-navy-50 hover:text-navy-950"
                        >
                            <X className="h-5 w-5" aria-hidden="true" />
                        </button>
                    </div>
                    <div className="flex max-h-[80vh] min-h-64 items-center justify-center overflow-auto bg-navy-50 p-3 sm:p-5">
                        {isPdf ? (
                            <iframe
                                src={resource.file_url}
                                title={`PDF preview: ${resource.title}`}
                                className="h-[75vh] w-full rounded-md border border-navy-100 bg-white"
                            />
                        ) : (
                            <Image
                                src={resource.file_url}
                                alt={`Preview of ${resource.title}`}
                                width={1600}
                                height={1200}
                                unoptimized
                                className="max-h-[75vh] w-auto max-w-full object-contain"
                            />
                        )}
                    </div>
                    <div className="flex justify-end border-t border-navy-100 px-4 py-3 sm:px-5">
                        <a
                            href={resource.file_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 rounded-md bg-navy-950 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-navy-800"
                        >
                            <Download className="h-4 w-4" aria-hidden="true" />
                            Download file
                        </a>
                    </div>
                </dialog>
            )}
        </article>
    );
}
