"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowBigUp, MessageSquare, Trash2 } from "lucide-react";
import { Post, getPostDescription, getPostTags } from "../types/post";
import { db } from "@/lib/firebase";
import {
    collection,
    deleteDoc,
    doc,
    getDocs,
    increment,
    updateDoc,
    writeBatch,
} from "firebase/firestore";
import { useAuth } from "@/context/AuthContext";
import CommentSection from "./CommentSection";

export default function PostCard({ post }: { post: Post }) {
    const { user } = useAuth();
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const description = getPostDescription(post);
    const tags = getPostTags(post);
    const createdAt = post.createdAt?.toDate?.();
    const initials = (post.authorName || "Anonymous").slice(0, 1).toUpperCase();
    const isOwnPost = user?.uid === post.userId;

    const handleLike = async () => {
        if (!post.id || isOwnPost) return;
        setSaving(true);

        try {
            await updateDoc(doc(db, "posts", post.id), {
                likeCount: increment(1),
            });
        } catch (error) {
            console.error("Like failed", error);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!post.id || !isOwnPost || deleting) return;

        const confirmed = window.confirm("Delete this post permanently?");
        if (!confirmed) return;

        setDeleting(true);

        try {
            const commentsSnapshot = await getDocs(collection(db, "posts", post.id, "comments"));
            const batch = writeBatch(db);

            commentsSnapshot.forEach((commentDoc) => {
                batch.delete(commentDoc.ref);
            });

            await batch.commit();
            await deleteDoc(doc(db, "posts", post.id));
        } catch (error) {
            console.error("Delete failed", error);
            setDeleting(false);
        }
    };

    return (
        <article className="grid overflow-hidden rounded-[1.35rem] border border-slate-200 bg-white shadow-[0_18px_45px_rgba(15,23,42,0.06)] md:grid-cols-[84px_1fr]">
            <div className="flex flex-row items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-4 md:flex-col md:justify-start md:border-b-0 md:border-r">
                <button
                    onClick={handleLike}
                    disabled={saving || deleting || isOwnPost}
                    className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-slate-300 md:flex-col md:bg-transparent md:px-0 md:py-0 md:text-slate-700 md:hover:bg-transparent"
                >
                    <ArrowBigUp className="h-5 w-5 md:h-6 md:w-6 md:text-orange-500" />
                    <span className="md:text-base">{post.likeCount}</span>
                </button>
                <span className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                    likes
                </span>
            </div>

            <div className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-4 text-sm text-slate-500">
                    <div className="flex flex-wrap items-center gap-3">
                        {post.authorImage ? (
                            <Image
                                src={post.authorImage}
                                alt={post.authorName || "Author"}
                                width={40}
                                height={40}
                                className="h-10 w-10 rounded-full object-cover"
                                unoptimized
                            />
                        ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900 text-sm font-bold text-white">
                                {initials}
                            </div>
                        )}
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-slate-900">{post.authorName || "Anonymous"}</span>
                            <span className="text-slate-300">•</span>
                            <span>{createdAt?.toLocaleString?.() || "Just now"}</span>
                        </div>
                    </div>

                    {isOwnPost ? (
                        <button
                            onClick={handleDelete}
                            disabled={deleting || saving}
                            className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400"
                        >
                            <Trash2 className="h-4 w-4" />
                            {deleting ? "Deleting..." : "Delete"}
                        </button>
                    ) : null}
                </div>

                <div className="mt-4 space-y-3">
                    <h3 className="text-2xl font-bold text-slate-950">
                        {post.title?.trim() || "Untitled post"}
                    </h3>
                    <p className="leading-7 text-slate-700">
                        {description || "No description was added to this post yet."}
                    </p>
                </div>

                {tags.length > 0 ? (
                    <div className="mt-4 flex flex-wrap gap-2">
                        {tags.map((tag) => (
                            <span
                                key={`${post.id}-${tag}`}
                                className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700"
                            >
                                #{tag}
                            </span>
                        ))}
                    </div>
                ) : null}

                <div className="mt-5 flex flex-wrap items-center gap-5 border-t border-slate-100 pt-4 text-sm text-slate-500">
                    <span className="inline-flex items-center gap-2">
                        <ArrowBigUp className="h-4 w-4 text-orange-500" />
                        {post.likeCount} {post.likeCount === 1 ? "upvote" : "upvotes"}
                    </span>
                    <span className="inline-flex items-center gap-2">
                        <MessageSquare className="h-4 w-4 text-slate-400" />
                        {post.commentCount ?? 0} {(post.commentCount ?? 0) === 1 ? "comment" : "comments"}
                    </span>
                </div>

                <CommentSection postId={post.id} initialCommentCount={post.commentCount ?? 0} />
            </div>
        </article>
    );
}
