"use client";

import { useEffect, useState } from "react";
import { LayoutList } from "lucide-react";
import { db } from "@/lib/firebase";
import { collection, query, orderBy, onSnapshot, limit } from "firebase/firestore";
import PostCard from "./PostCard";
import { Post } from "../types/post";

export default function PostFeed() {
    const [posts, setPosts] = useState<Post[]>([]);

    useEffect(() => {
        const q = query(collection(db, "posts"), orderBy("createdAt", "desc"), limit(20));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const data: Post[] = snapshot.docs.map((doc) => ({
                id: doc.id,
                ...(doc.data() as Omit<Post, "id">),
            }));

            setPosts(data);
        });

        return () => unsubscribe();
    }, []);

    return (
        <section className="space-y-5">
            <div className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_18px_45px_rgba(15,23,42,0.06)] lg:flex-row lg:items-center lg:justify-between">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.28em] text-orange-500">
                        Feed
                    </p>
                    <h2 className="mt-2 text-2xl font-bold text-slate-950">
                        Community posts
                    </h2>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700">
                        <LayoutList className="h-4 w-4 text-orange-500" />
                        {posts.length} posts
                    </span>
                </div>
            </div>

            <div className="space-y-4">
                {posts.length === 0 ? (
                    <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center shadow-[0_18px_45px_rgba(15,23,42,0.05)]">
                        <h3 className="text-xl font-semibold text-slate-950">No posts yet</h3>
                        <p className="mt-2 text-sm text-slate-500">
                            Create the first post with a title, description, and tags to start the feed.
                        </p>
                    </div>
                ) : (
                    posts.map((post) => <PostCard key={post.id} post={post} />)
                )}
            </div>
        </section>
    );
}
