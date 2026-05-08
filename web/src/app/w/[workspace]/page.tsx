"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@repo/ui";
import {
  mockWorkspaces,
  getChannelsByWorkspace,
  mockUsers,
} from "@/lib/mock-data";
import {
  Hash,
  Lock,
  MessageSquare,
  Users,
  ArrowRight,
} from "lucide-react";

export default function WorkspaceHomePage() {
  const params = useParams();
  const router = useRouter();
  const workspaceSlug = params.workspace as string;
  const { user } = useAuth();

  const workspace =
    mockWorkspaces.find((w) => w.slug === workspaceSlug) || mockWorkspaces[0];
  const channels = getChannelsByWorkspace(workspace.id);
  const publicChannels = channels.filter((c) => c.type === "public");
  const privateChannels = channels.filter((c) => c.type === "private");

  // Redirect to general channel if available
  useEffect(() => {
    const generalChannel = channels.find((c) => c.name === "general");
    if (generalChannel) {
      const timer = setTimeout(() => {
        router.push(`/w/${workspaceSlug}/c/${generalChannel.id}`);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [channels, workspaceSlug, router]);

  return (
    <div className="flex h-full flex-col items-center justify-center bg-gray-50 p-8">
      <div className="mx-auto max-w-2xl text-center">
        <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-xl bg-[#4A154B] mx-auto">
          <MessageSquare className="h-8 w-8 text-white" />
        </div>

        <h1 className="mb-2 text-3xl font-bold text-gray-900">
          Welcome to {workspace.name}
        </h1>
        <p className="mb-8 text-gray-600">
          {workspace.description || "Your team workspace for real-time collaboration"}
        </p>

        {user && (
          <p className="mb-6 text-sm text-gray-500">
            Signed in as <span className="font-semibold">{user.displayName || user.username}</span>
          </p>
        )}

        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-lg border bg-white p-4 text-left shadow-sm">
            <div className="mb-2 flex items-center gap-2 text-gray-700">
              <Hash className="h-5 w-5" />
              <span className="font-semibold">Public Channels</span>
            </div>
            <p className="mb-3 text-sm text-gray-500">
              {publicChannels.length} channels available
            </p>
            <div className="space-y-1">
              {publicChannels.slice(0, 3).map((channel) => (
                <button
                  key={channel.id}
                  onClick={() => router.push(`/w/${workspaceSlug}/c/${channel.id}`)}
                  className="flex w-full items-center gap-2 rounded px-2 py-1 text-left text-sm text-gray-700 hover:bg-gray-100"
                >
                  <Hash className="h-3.5 w-3.5 text-gray-400" />
                  {channel.name}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-lg border bg-white p-4 text-left shadow-sm">
            <div className="mb-2 flex items-center gap-2 text-gray-700">
              <Lock className="h-5 w-5" />
              <span className="font-semibold">Private Channels</span>
            </div>
            <p className="mb-3 text-sm text-gray-500">
              {privateChannels.length} private channels
            </p>
            <div className="space-y-1">
              {privateChannels.slice(0, 3).map((channel) => (
                <button
                  key={channel.id}
                  onClick={() => router.push(`/w/${workspaceSlug}/c/${channel.id}`)}
                  className="flex w-full items-center gap-2 rounded px-2 py-1 text-left text-sm text-gray-700 hover:bg-gray-100"
                >
                  <Lock className="h-3.5 w-3.5 text-gray-400" />
                  {channel.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mb-8 rounded-lg border bg-white p-4 text-left shadow-sm">
          <div className="mb-3 flex items-center gap-2 text-gray-700">
            <Users className="h-5 w-5" />
            <span className="font-semibold">Team Members</span>
            <span className="text-sm text-gray-500">({mockUsers.length} members)</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {mockUsers.map((u) => (
              <button
                key={u.id}
                onClick={() => router.push(`/w/${workspaceSlug}/dm/${u.id}`)}
                className="flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm hover:bg-gray-50"
              >
                {u.avatar ? (
                  <img
                    src={u.avatar}
                    alt={u.displayName}
                    className="h-6 w-6 rounded-full"
                  />
                ) : (
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#4A154B] text-xs text-white">
                    {(u.displayName || u.username)[0].toUpperCase()}
                  </div>
                )}
                {u.displayName}
              </button>
            ))}
          </div>
        </div>

        {publicChannels.length > 0 && (
          <Button
            onClick={() =>
              router.push(`/w/${workspaceSlug}/c/${publicChannels[0].id}`)
            }
            className="bg-[#4A154B] hover:bg-[#3a1039]"
          >
            Jump to #{publicChannels[0].name}
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
