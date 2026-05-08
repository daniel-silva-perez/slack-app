"use client";

import { useParams } from "next/navigation";
import { Sidebar } from "@/components/Sidebar";
import { useAuth } from "@/lib/auth-context";
import { Skeleton } from "@repo/ui";

export default function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const params = useParams();
  const workspaceSlug = params.workspace as string;
  const { isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex h-screen w-screen">
        <div className="w-64 bg-[#3A283A] p-4">
          <Skeleton className="mb-4 h-8 w-3/4 bg-white/10" />
          <Skeleton className="mb-2 h-4 w-1/2 bg-white/10" />
          <Skeleton className="mb-2 h-4 w-2/3 bg-white/10" />
          <Skeleton className="mb-2 h-4 w-1/2 bg-white/10" />
          <Skeleton className="mb-2 h-4 w-2/3 bg-white/10" />
        </div>
        <div className="flex-1 p-8">
          <Skeleton className="mb-4 h-8 w-1/3" />
          <Skeleton className="mb-2 h-4 w-full" />
          <Skeleton className="mb-2 h-4 w-3/4" />
          <Skeleton className="mb-2 h-4 w-5/6" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden">
      <Sidebar workspaceSlug={workspaceSlug} />
      <main className="flex flex-1 flex-col overflow-hidden bg-white">
        {children}
      </main>
    </div>
  );
}
