"use client";

import { auth, db } from "@/lib/firebase";
import { GoogleAuthProvider, signInWithPopup, User } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";

export default function LoginButton() {
    const handleLogin = async (): Promise<void> => {
        try {
            const provider = new GoogleAuthProvider();

            const result = await signInWithPopup(auth, provider);
            const user: User = result.user;

            await setDoc(
                doc(db, "users", user.uid),
                {
                    name: user.displayName,
                    email: user.email,
                    profilePic: user.photoURL,
                    createdAt: new Date(),
                },
                { merge: true }
            );

            console.log("Login Success:", user);
        } catch (error) {
            console.error("Login Error:", error);
        }
    };

    return (
        <button
            onClick={handleLogin}
            className="rounded-full bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600"
        >
            Sign in with Google
        </button>
    );
}
