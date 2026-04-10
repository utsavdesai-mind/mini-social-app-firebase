export interface AppUser {
    uid: string;
    name: string | null;
    email: string | null;
    profilePic: string | null;
    createdAt: Date;
}