import { auth } from '@/app/api/auth/[...nextauth]/options';
import { redirect } from 'next/navigation';
import { ReactNode } from 'react';
import AdminNavigation from '@/components/admin-navigation';

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await auth();

  if (!session) {
    redirect('/auth/signin?callbackUrl=/admin');
  }

  if (session.user.role !== 'ADMIN') {
    redirect('/');
  }

  return (
    <div className="min-h-screen flex flex-col">
      <div className="container mx-auto px-4 py-4 md:py-8">
        {/* Header */}
        <div className="mb-6 md:mb-8">
          <h1 className="text-2xl md:text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">
            Manage your portfolio and view analytics
          </p>
        </div>

        {/* Navigation */}
        <AdminNavigation />

        {/* Content */}
        <div className="mt-6">
          {children}
        </div>
      </div>
    </div>
  );
}
