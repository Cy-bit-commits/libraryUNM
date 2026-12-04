"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { Resource } from "@/types";
import { Download, FileText, Calendar, Eye, X } from "lucide-react";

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

    return (
        <article className="rounded-xl border border-navy-100 bg-white p-5 transition hover:border-navy-800/30 hover:shadow-md sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex min-w-0 items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy-50 text-navy-800">
                        <FileText className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                        <h3 className="break-words text-lg font-semibold text-navy-950">
                            {resource.title}
                        </h3>
                    </div>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                    {canPreview && (
                        <button
                            type="button"
                            onClick={() => previewDialog.current?.showModal()}
                            className="inline-flex items-center justify-center gap-2 rounded-md border border-navy-100 bg-white px-3.5 py-2 text-sm font-medium text-navy-950 transition hover:bg-navy-50"
                        >
                            <Eye className="h-4 w-4" aria-hidden="true" />
                            Preview
                        </button>
                    )}
                    <a
                        href={resource.file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 rounded-md bg-navy-950 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-navy-800"
                    >
                        <Download className="h-4 w-4" aria-hidden="true" />
                        Download
                    </a>
                </div>
            </div>

            {categoryTags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2" aria-label="Resource tags">
                    {categoryTags.map((tag) => (
                        <Link
                            key={tag.id}
                            href={`/category/${tag.id}`}
                            className="rounded-md bg-navy-50 px-2.5 py-1 text-xs font-medium text-navy-800 transition hover:bg-navy-100"
                        >
                            #{tag.name}
                        </Link>
                    ))}
                </div>
            )}

            {resource.description && (
                <p className="mt-4 line-clamp-2 text-sm leading-6 text-navy-800/75">
                    {resource.description}
                </p>
            )}

            <div className="mt-4 flex items-center justify-between border-t border-navy-100 pt-3 text-xs text-navy-800/65">
                <div className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{new Date(resource.created_at).toLocaleDateString()}</span>
                </div>
                {resource.file_type && (
                    <span className="font-mono uppercase">{resource.file_type}</span>
                )}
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
