"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { logout, selectAuth } from "@/store/slices/authSlice";
import { Button } from "@/components/ui/button";

export function CompanySidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(selectAuth);

  const handleLogout = async () => {
    await dispatch(logout());
    router.push("/sign-in");
  };

  const navItems = [
    { href: "/company", label: "Company Details", icon: "🏢", exact: true },
    { href: "/company/brands", label: "Brands", icon: "🏷️", exact: false },
    { href: "/company/suppliers", label: "Suppliers", icon: "📦", exact: false },
    { href: "/company/users", label: "Users", icon: "👥", exact: false },
    { href: "/company/profile", label: "Profile", icon: "👤", exact: true },
  ];

  return (
    <div className="flex h-screen w-64 flex-col border-r bg-card">
      <div className="border-b p-6">
        <h2 className="text-lg font-semibold">Company Portal</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {user?.firstName} {user?.lastName}
        </p>
        <p className="text-xs text-muted-foreground">{user?.email}</p>
      </div>

      <nav className="flex-1 space-y-1 p-4">
        {navItems.map((item) => {
          const isActive = item.exact
            ? pathname === item.href || pathname === `${item.href}/edit`
            : pathname?.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              }`}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t p-4">
        <Button variant="outline" className="w-full" onClick={handleLogout}>
          Logout
        </Button>
      </div>
    </div>
  );
}
