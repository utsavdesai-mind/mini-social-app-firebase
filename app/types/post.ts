import { Timestamp } from "firebase/firestore";

export interface Post {
    id: string;
    userId: string;
    authorName?: string;
    authorImage?: string | null;
    title?: string;
    description?: string;
    tags?: string[];
    caption?: string;
    createdAt: Timestamp;
    likeCount: number;
    commentCount?: number;
}

export function getPostDescription(post: Post) {
    return post.description?.trim() || post.caption?.trim() || "";
}

export function getPostTags(post: Post) {
    return Array.isArray(post.tags) ? post.tags.filter(Boolean) : [];
}
