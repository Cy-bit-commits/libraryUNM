import Link from "next/link";
import { BookOpen, Upload } from "lucide-react";

export default function Navigation() {
    return (
        <header className="sticky top-0 z-40 border-b border-navy-100 bg-white/95 backdrop-blur">
            <nav
                aria-label="Main navigation"
                className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-4 px-5 py-3 sm:px-8"
            >
                <Link
                    href="/"
                    className="flex items-center gap-2.5 font-semibold tracking-tight text-navy-950"
                >
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-950 text-white">
                        <BookOpen className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span>UNM Resource Library</span>
                </Link>

                <div className="flex items-center gap-2 sm:gap-3">
                    <Link
                        href="/"
                        className="hidden rounded-md px-3 py-2 text-sm font-medium text-navy-800 hover:bg-navy-50 sm:inline-flex"
                    >
                        Browse
                    </Link>
                    <Link
                        href="/upload"
                        className="inline-flex items-center gap-2 rounded-md bg-navy-950 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-navy-800"
                    >
                        <Upload className="h-4 w-4" aria-hidden="true" />
                        <span>Upload</span>
                    </Link>
                    <Link
                        href="/login"
                        className="rounded-md px-2 py-2 text-sm font-medium text-navy-800 hover:bg-navy-50 sm:px-3"
                    >
                        Log in
                    </Link>
                </div>
            </nav>
        </header>
    );
}