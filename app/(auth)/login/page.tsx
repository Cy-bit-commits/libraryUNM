"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { signInUser } from "@/services/authService";

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setErrorMsg(null);

        const { data, error } = await signInUser(email, password);

        if (error) {
            setErrorMsg(error.message);
            setLoading(false);
        } else if (data) {
            router.push("/");
        }
    };

    return (
        <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
            <div className="mx-auto grid max-w-4xl overflow-hidden rounded-2xl border border-navy-100 bg-white md:grid-cols-[0.9fr_1.1fr]">
                <aside className="hidden bg-navy-950 p-9 text-white md:flex md:flex-col md:justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-white text-navy-950">
                        <BookOpen className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                        <p className="text-2xl font-semibold tracking-tight">UNM Resource Library</p>
                        <p className="mt-3 text-sm leading-6 text-white/70">
                            Find study materials and share resources with the community.
                        </p>
                    </div>
                </aside>

                <div className="p-6 sm:p-9">
                    <p className="text-sm font-medium text-navy-800">Welcome back</p>
                    <h1 className="mt-1 text-2xl font-semibold tracking-tight text-navy-950">
                        Log in
                    </h1>
                    <p className="mt-2 text-sm text-navy-800/65">
                        Continue to your resource library.
                    </p>

                    {errorMsg && (
                        <div role="alert" className="mt-5 rounded-md border border-navy-800/20 bg-navy-50 p-3 text-sm text-navy-950">
                            {errorMsg}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                        <div>
                            <label htmlFor="login-email" className="block text-sm font-medium text-navy-950">
                                Email
                            </label>
                            <input
                                id="login-email"
                                type="email"
                                required
                                autoComplete="email"
                                placeholder="you@example.com"
                                className="mt-1.5 w-full rounded-md border border-navy-100 px-3 py-2.5 text-sm text-navy-950 placeholder:text-navy-800/40 focus:border-navy-800 focus:outline-none"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>

                        <div>
                            <label htmlFor="login-password" className="block text-sm font-medium text-navy-950">
                                Password
                            </label>
                            <input
                                id="login-password"
                                type="password"
                                required
                                autoComplete="current-password"
                                placeholder="Enter your password"
                                className="mt-1.5 w-full rounded-md border border-navy-100 px-3 py-2.5 text-sm text-navy-950 placeholder:text-navy-800/40 focus:border-navy-800 focus:outline-none"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full rounded-md bg-navy-950 py-3 text-sm font-semibold text-white transition hover:bg-navy-800 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {loading ? "Logging in..." : "Log in"}
                        </button>
                    </form>

                    <p className="mt-5 text-center text-sm text-navy-800/70">
                        New here?{" "}
                        <Link href="/register" className="font-semibold text-navy-950 underline underline-offset-4">
                            Create an account
                        </Link>
                    </p>
                </div>
            </div>
        </main>
    );
}
