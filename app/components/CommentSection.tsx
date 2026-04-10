"use client";

import Image from "next/image";
import { FormEvent, useEffect, useMemo, useState } from "react";
import {
    addDoc,
    collection,
    doc,
    getDocs,
    increment,
    onSnapshot,
    orderBy,
    query,
    serverTimestamp,
    updateDoc,
    where,
    writeBatch,
} from "firebase/firestore";
import { MessageSquareMore, Reply, SendHorizonal, Trash2 } from "lucide-react";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { Comment } from "@/app/types/comment";

type CommentSectionProps = {
    postId: string;
    initialCommentCount?: number;
};

function Avatar({
    image,
    name,
    size = 36,
}: {
    image?: string | null;
    name?: string;
    size?: number;
}) {
    const initials = (name || "Anonymous").slice(0, 1).toUpperCase();

    if (image) {
        return (
            <Image
                src={image}
                alt={name || "Author"}
                width={size}
                height={size}
                className="rounded-full object-cover"
                unoptimized
            />
        );
    }

    return (
        <div
            className="flex items-center justify-center rounded-full bg-slate-900 font-semibold text-white"
            style={{ width: size, height: size }}
        >
            {initials}
        </div>
    );
}

function formatTimestamp(date?: Date) {
    return date?.toLocaleString?.() || "Just now";
}

export default function CommentSection({
    postId,
    initialCommentCount = 0,
}: CommentSectionProps) {
    const { user } = useAuth();
    const [comments, setComments] = useState<Comment[]>([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
    const [replyingTo, setReplyingTo] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [deletingId, setDeletingId] = useState<string | null>(null);

    useEffect(() => {
        setLoading(true);

        const commentsQuery = query(
            collection(db, "posts", postId, "comments"),
            orderBy("createdAt", "asc")
        );

        const unsubscribe = onSnapshot(commentsQuery, (snapshot) => {
            const data = snapshot.docs.map((commentDoc) => ({
                id: commentDoc.id,
                ...(commentDoc.data() as Omit<Comment, "id">),
            }));

            setComments(data);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [postId]);

    const totalComments = loading ? initialCommentCount : comments.length;

    const rootComments = useMemo(
        () => comments.filter((comment) => comment.depth === 1),
        [comments]
    );

    const replyMap = useMemo(() => {
        return comments
            .filter((comment) => comment.depth === 2 && comment.parentId)
            .reduce<Record<string, Comment[]>>((accumulator, comment) => {
                const key = comment.parentId as string;
                accumulator[key] = accumulator[key] ? [...accumulator[key], comment] : [comment];
                return accumulator;
            }, {});
    }, [comments]);

    const createComment = async (content: string, parentId: string | null = null) => {
        if (!user) return;

        const trimmed = content.trim();
        if (!trimmed) return;

        const depth: 1 | 2 = parentId ? 2 : 1;

        setSubmitting(true);

        try {
            await addDoc(collection(db, "posts", postId, "comments"), {
                postId,
                parentId,
                depth,
                userId: user.uid,
                authorName: user.displayName || "Anonymous",
                authorImage: user.photoURL || null,
                content: trimmed,
                createdAt: serverTimestamp(),
            });

            await updateDoc(doc(db, "posts", postId), {
                commentCount: increment(1),
            });

            if (parentId) {
                setReplyDrafts((current) => ({ ...current, [parentId]: "" }));
                setReplyingTo(null);
            } else {
                setMessage("");
            }
        } catch (error) {
            console.error("Comment create failed", error);
        } finally {
            setSubmitting(false);
        }
    };

    const handleSubmitRootComment = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        await createComment(message, null);
    };

    const handleSubmitReply = async (
        event: FormEvent<HTMLFormElement>,
        parentId: string
    ) => {
        event.preventDefault();
        await createComment(replyDrafts[parentId] || "", parentId);
    };

    const handleDeleteComment = async (comment: Comment) => {
        if (!user || user.uid !== comment.userId || deletingId) return;

        const confirmed = window.confirm("Delete this comment permanently?");
        if (!confirmed) return;

        setDeletingId(comment.id);

        try {
            const commentsCollection = collection(db, "posts", postId, "comments");
            const batch = writeBatch(db);
            let removedCount = 1;

            batch.delete(doc(db, "posts", postId, "comments", comment.id));

            if (comment.depth === 1) {
                const repliesSnapshot = await getDocs(
                    query(commentsCollection, where("parentId", "==", comment.id))
                );

                repliesSnapshot.forEach((replyDoc) => {
                    batch.delete(replyDoc.ref);
                    removedCount += 1;
                });
            }

            await batch.commit();
            await updateDoc(doc(db, "posts", postId), {
                commentCount: increment(-removedCount),
            });
        } catch (error) {
            console.error("Comment delete failed", error);
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <section className="mt-6 rounded-3xl border border-slate-200 bg-slate-50/90 p-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2">
                    <MessageSquareMore className="h-5 w-5 text-orange-500" />
                    <div>
                        <h4 className="font-semibold text-slate-900">Comments</h4>
                        <p className="text-sm text-slate-500">
                            Realtime discussion with replies up to 2 levels deep.
                        </p>
                    </div>
                </div>
                <span className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700">
                    {totalComments} {totalComments === 1 ? "comment" : "comments"}
                </span>
            </div>

            <div className="mt-4 space-y-4">
                <form onSubmit={handleSubmitRootComment} className="rounded-2xl border border-slate-200 bg-white p-4">
                    <label className="block">
                        <span className="text-sm font-semibold text-slate-700">Add a comment</span>
                        <textarea
                            value={message}
                            onChange={(event) => setMessage(event.target.value)}
                            placeholder="Write a thoughtful comment..."
                            className="mt-2 min-h-28 w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-orange-400 focus:bg-white"
                        />
                    </label>

                    <div className="mt-3 flex items-center justify-between gap-3">
                        <p className="text-xs text-slate-500">
                            Keep replies structured. This thread supports one reply level only.
                        </p>
                        <button
                            type="submit"
                            disabled={submitting || !message.trim()}
                            className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:bg-slate-300"
                        >
                            <SendHorizonal className="h-4 w-4" />
                            {submitting ? "Posting..." : "Comment"}
                        </button>
                    </div>
                </form>

                {loading ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">
                        Loading comments...
                    </div>
                ) : rootComments.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">
                        No comments yet. Start the conversation.
                    </div>
                ) : (
                    rootComments.map((comment) => {
                        const replies = replyMap[comment.id] || [];
                        const isOwnComment = user?.uid === comment.userId;

                        return (
                            <article key={comment.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex min-w-0 items-start gap-3">
                                        <Avatar
                                            image={comment.authorImage}
                                            name={comment.authorName}
                                        />
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
                                                <span className="font-semibold text-slate-900">
                                                    {comment.authorName || "Anonymous"}
                                                </span>
                                                <span className="text-slate-300">•</span>
                                                <span>
                                                    {formatTimestamp(comment.createdAt?.toDate?.())}
                                                </span>
                                            </div>
                                            <p className="mt-2 whitespace-pre-wrap leading-7 text-slate-700">
                                                {comment.content}
                                            </p>
                                        </div>
                                    </div>

                                    {isOwnComment ? (
                                        <button
                                            onClick={() => handleDeleteComment(comment)}
                                            disabled={deletingId === comment.id}
                                            className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100 disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                            {deletingId === comment.id ? "Deleting..." : "Delete"}
                                        </button>
                                    ) : null}
                                </div>

                                <div className="mt-4 flex flex-wrap items-center gap-3">
                                    <button
                                        onClick={() =>
                                            setReplyingTo((current) =>
                                                current === comment.id ? null : comment.id
                                            )
                                        }
                                        className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-200"
                                    >
                                        <Reply className="h-3.5 w-3.5" />
                                        Reply
                                    </button>
                                    <span className="text-xs text-slate-500">
                                        {replies.length} {replies.length === 1 ? "reply" : "replies"}
                                    </span>
                                </div>

                                {replyingTo === comment.id ? (
                                    <form
                                        onSubmit={(event) => handleSubmitReply(event, comment.id)}
                                        className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-3"
                                    >
                                        <textarea
                                            value={replyDrafts[comment.id] || ""}
                                            onChange={(event) =>
                                                setReplyDrafts((current) => ({
                                                    ...current,
                                                    [comment.id]: event.target.value,
                                                }))
                                            }
                                            placeholder="Write your reply..."
                                            className="min-h-24 w-full resize-none rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-orange-400"
                                        />
                                        <div className="mt-3 flex items-center justify-end gap-2">
                                            <button
                                                type="button"
                                                onClick={() => setReplyingTo(null)}
                                                className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                type="submit"
                                                disabled={submitting || !(replyDrafts[comment.id] || "").trim()}
                                                className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-orange-600 disabled:bg-slate-300"
                                            >
                                                <SendHorizonal className="h-3.5 w-3.5" />
                                                Reply
                                            </button>
                                        </div>
                                    </form>
                                ) : null}

                                {replies.length > 0 ? (
                                    <div className="mt-4 space-y-3 border-l-2 border-orange-100 pl-4">
                                        {replies.map((reply) => {
                                            const isOwnReply = user?.uid === reply.userId;

                                            return (
                                                <div
                                                    key={reply.id}
                                                    className="rounded-2xl border border-slate-200 bg-slate-50 p-3"
                                                >
                                                    <div className="flex items-start justify-between gap-3">
                                                        <div className="flex min-w-0 items-start gap-3">
                                                            <Avatar
                                                                image={reply.authorImage}
                                                                name={reply.authorName}
                                                                size={32}
                                                            />
                                                            <div className="min-w-0">
                                                                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                                                                    <span className="font-semibold text-slate-900">
                                                                        {reply.authorName || "Anonymous"}
                                                                    </span>
                                                                    <span className="text-slate-300">•</span>
                                                                    <span>
                                                                        {formatTimestamp(reply.createdAt?.toDate?.())}
                                                                    </span>
                                                                </div>
                                                                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                                                                    {reply.content}
                                                                </p>
                                                            </div>
                                                        </div>

                                                        {isOwnReply ? (
                                                            <button
                                                                onClick={() => handleDeleteComment(reply)}
                                                                disabled={deletingId === reply.id}
                                                                className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-red-600 transition hover:bg-red-50 disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400"
                                                            >
                                                                <Trash2 className="h-3 w-3" />
                                                                {deletingId === reply.id ? "Deleting..." : "Delete"}
                                                            </button>
                                                        ) : null}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : null}
                            </article>
                        );
                    })
                )}
            </div>
        </section>
    );
}
