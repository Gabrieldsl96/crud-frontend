"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import useAuthStore from "@/features/auth/store/authStore";
import { useLogout } from "@/features/auth/hooks/useAuth";
import { ROLE_LABELS } from "@/shared/constants";

function Navbar() {
  const user = useAuthStore((state) => state.user);
  const { handleLogout, loading } = useLogout();
  const pathname = usePathname();
  const isAdminOrSuperAdmin = user?.role === "ADMIN" || user?.role === "SUPERADMIN";

  const navLinks = [
    { href: "/dashboard", label: "Dashboard" },
    ...(isAdminOrSuperAdmin ? [{ href: "/users", label: "Usuários" }] : []),
  ];

  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between">
      <div className="flex items-center gap-6">
        <span className="font-bold text-blue-600 text-lg">CRUD Usuários</span>
        <div className="flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm px-3 py-1.5 rounded-lg transition-colors ${
                pathname === link.href
                  ? "bg-blue-50 text-blue-600 font-medium"
                  : "text-gray-600 hover:text-gray-800 hover:bg-gray-100"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3">
        {user && (
          <div className="text-right">
            <p className="text-sm font-medium text-gray-800">{user.name}</p>
            <p className="text-xs text-gray-400">{ROLE_LABELS[user.role] ?? user.role}</p>
          </div>
        )}
        <button
          onClick={handleLogout}
          disabled={loading}
          className="text-sm text-red-500 hover:text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
        >
          {loading ? "Saindo..." : "Sair"}
        </button>
      </div>
    </nav>
  );
}

/**
 * Layout protegido do dashboard.
 */
export default function DashboardLayout({ children }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-7xl mx-auto px-6 py-8">{children}</main>
    </div>
  );
}
