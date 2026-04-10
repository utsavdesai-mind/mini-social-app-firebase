"use client";

import { useState } from "react";
import { db } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { useAuth } from "@/context/AuthContext";
import { PlusCircle, Sparkles, Tags } from "lucide-react";

export default function CreatePost() {
    const { user } = useAuth();

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [tags, setTags] = useState("");
    const [loading, setLoading] = useState(false);

    const handlePost = async () => {
        if (!user || !title.trim() || !description.trim()) return;

        const parsedTags = tags
            .split(",")
            .map((tag) => tag.trim().replace(/^#/, ""))
            .filter(Boolean)
            .slice(0, 5);

        try {
            setLoading(true);

            await addDoc(collection(db, "posts"), {
                userId: user.uid,
                authorName: user.displayName || "Anonymous",
                authorImage: user.photoURL || null,
                title: title.trim(),
                description: description.trim(),
                tags: parsedTags,
                createdAt: serverTimestamp(),
                likeCount: 0,
                commentCount: 0,
            });

            setTitle("");
            setDescription("");
            setTags("");
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="rounded-3xl border border-white/10 bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.28em] text-orange-500">
                        Create post
                    </p>
                    <h2 className="mt-2 text-2xl font-bold text-slate-950">
                        Share something worth discussing
                    </h2>
                    <p className="mt-2 text-sm text-slate-500">
                        Add a strong title, a clear description, and a few tags so your feed feels organized.
                    </p>
                </div>
                <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-700">
                    <PlusCircle className="h-4 w-4" />
                    {user?.displayName || "Guest"}
                </span>
            </div>

            <div className="mt-5 grid gap-4">
                <label className="grid gap-2">
                    <span className="text-sm font-semibold text-slate-700">Title</span>
                    <input
                        placeholder="Example: Best way to build a clean social feed UI?"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-950 outline-none transition focus:border-orange-400 focus:bg-white"
                    />
                </label>

                <label className="grid gap-2">
                    <span className="text-sm font-semibold text-slate-700">Description</span>
                    <textarea
                        placeholder="Write the full context here..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="min-h-37.5 w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-slate-950 outline-none transition focus:border-orange-400 focus:bg-white"
                    />
                </label>

                <label className="grid gap-2">
                    <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700">
                        <Tags className="h-4 w-4 text-orange-500" />
                        Tags
                    </span>
                    <input
                        placeholder="react, ui, firebase"
                        value={tags}
                        onChange={(e) => setTags(e.target.value)}
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-950 outline-none transition focus:border-orange-400 focus:bg-white"
                    />
                </label>
            </div>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="inline-flex items-center gap-2 text-sm text-slate-500">
                    <Sparkles className="h-4 w-4 text-orange-500" />
                    Titles and tags make the feed easier to scan.
                </p>
                <button
                    onClick={handlePost}
                    disabled={loading || !title.trim() || !description.trim()}
                    className="inline-flex items-center justify-center rounded-full bg-orange-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                    {loading ? "Posting..." : "Publish post"}
                </button>
            </div>
        </section>
    );
}
