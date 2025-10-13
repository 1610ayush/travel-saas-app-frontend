import { CompanySidebar } from '@/components/CompanySidebar';
import { ProtectedRoute } from '@/components/ProtectedRoute';

export default function CompanyLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute requireCompanyAdmin>
      <div className="flex h-screen">
        <CompanySidebar />
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </ProtectedRoute>
  );
}
