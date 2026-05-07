"use client";

import { auth } from "@/lib/firebase";
import { onAuthStateChanged, User } from "firebase/auth";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import AdminSidebar from "./AdminSidebar";

export default function AdminGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);

  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser && !isLoginPage) {
        router.push("/admin/login");
      }

      if (currentUser && isLoginPage) {
        router.push("/admin/dashboard");
      }

      setUser(currentUser);
      setChecking(false);
    });

    return () => unsub();
  }, [router, isLoginPage]);

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <div className="rounded-2xl bg-white px-8 py-6 text-center shadow-sm">
          <p className="text-sm font-medium text-slate-600">
            Memeriksa sesi admin...
          </p>
        </div>
      </div>
    );
  }

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <AdminSidebar />
      <main className="min-h-screen p-5 lg:ml-72 lg:p-8">{children}</main>
    </div>
  );
}
