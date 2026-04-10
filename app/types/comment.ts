import { Timestamp } from "firebase/firestore";

export interface Comment {
    id: string;
    postId: string;
    parentId: string | null;
    depth: 1 | 2;
    userId: string;
    authorName?: string;
    authorImage?: string | null;
    content: string;
    createdAt: Timestamp;
}
