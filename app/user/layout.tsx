import { UserSidebar } from '@/components/UserSidebar';
import { ProtectedRoute } from '@/components/ProtectedRoute';

export default function UserLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute>
      <div className="flex h-screen">
        <UserSidebar />
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </ProtectedRoute>
  );
}
