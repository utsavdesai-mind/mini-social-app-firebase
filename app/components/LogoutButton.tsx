"use client";

import { auth } from "@/lib/firebase";
import { signOut } from "firebase/auth";

export default function LogoutButton() {
    const handleLogout = async (): Promise<void> => {
        await signOut(auth);
    };

    return (
        <button
            onClick={handleLogout}
            className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
        >
            Logout
        </button>
    );
}
