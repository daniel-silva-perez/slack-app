export interface MockUser {
  id: string;
  username: string;
  email: string;
  displayName: string;
  avatar?: string;
  status: "online" | "away" | "offline";
  bio?: string;
}

export interface MockChannel {
  id: string;
  name: string;
  type: "public" | "private";
  workspaceId: string;
  topic?: string;
  description?: string;
  memberCount: number;
  createdBy: string;
}

export interface MockMessage {
  id: string;
  content: string;
  channelId: string;
  userId: string;
  parentId?: string;
  createdAt: string;
  updatedAt: string;
  user?: MockUser;
  reactions?: MockReaction[];
  replies?: MockMessage[];
}

export interface MockReaction {
  id: string;
  emoji: string;
  messageId: string;
  userId: string;
  userIds: string[];
}

export interface MockWorkspace {
  id: string;
  name: string;
  slug: string;
  ownerId: string;
  description?: string;
  memberCount: number;
}

export interface MockDirectMessage {
  id: string;
  userId: string;
  otherUserId: string;
  workspaceId: string;
  messages: MockMessage[];
}

// Mock Users
export const mockUsers: MockUser[] = [
  {
    id: "u1",
    username: "sarahchen",
    email: "sarah@acme.com",
    displayName: "Sarah Chen",
    status: "online",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=sarah",
    bio: "Engineering Manager",
  },
  {
    id: "u2",
    username: "alexrivera",
    email: "alex@acme.com",
    displayName: "Alex Rivera",
    status: "online",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=alex",
    bio: "Senior Frontend Developer",
  },
  {
    id: "u3",
    username: "jordanlee",
    email: "jordan@acme.com",
    displayName: "Jordan Lee",
    status: "away",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=jordan",
    bio: "Backend Developer",
  },
  {
    id: "u4",
    username: "mikewilson",
    email: "mike@acme.com",
    displayName: "Mike Wilson",
    status: "offline",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=mike",
    bio: "DevOps Engineer",
  },
  {
    id: "u5",
    username: "emmataylor",
    email: "emma@acme.com",
    displayName: "Emma Taylor",
    status: "online",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=emma",
    bio: "Product Designer",
  },
  {
    id: "u6",
    username: "davidpark",
    email: "david@acme.com",
    displayName: "David Park",
    status: "online",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=david",
    bio: "Full Stack Developer",
  },
  {
    id: "u7",
    username: "lisaanderson",
    email: "lisa@acme.com",
    displayName: "Lisa Anderson",
    status: "away",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=lisa",
    bio: "QA Engineer",
  },
  {
    id: "u8",
    username: "tommartinez",
    email: "tom@acme.com",
    displayName: "Tom Martinez",
    status: "offline",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=tom",
    bio: "Technical Lead",
  },
];

export const currentMockUser: MockUser = mockUsers[0];

// Mock Workspaces
export const mockWorkspaces: MockWorkspace[] = [
  {
    id: "ws1",
    name: "Acme Corporation",
    slug: "default",
    ownerId: "u1",
    description: "Main workspace for Acme Corp",
    memberCount: 8,
  },
  {
    id: "ws2",
    name: "Project Phoenix",
    slug: "phoenix",
    ownerId: "u8",
    description: "Next-gen product development",
    memberCount: 5,
  },
];

// Mock Channels
export const mockChannels: MockChannel[] = [
  {
    id: "c1",
    name: "general",
    type: "public",
    workspaceId: "ws1",
    topic: "General announcements and discussions",
    description: "Company-wide announcements and general chat",
    memberCount: 8,
    createdBy: "u1",
  },
  {
    id: "c2",
    name: "engineering",
    type: "public",
    workspaceId: "ws1",
    topic: "Engineering discussions",
    description: "Technical discussions and code reviews",
    memberCount: 6,
    createdBy: "u2",
  },
  {
    id: "c3",
    name: "design",
    type: "public",
    workspaceId: "ws1",
    topic: "Design system and UI/UX",
    description: "Design discussions and feedback",
    memberCount: 4,
    createdBy: "u5",
  },
  {
    id: "c4",
    name: "random",
    type: "public",
    workspaceId: "ws1",
    topic: "Random fun stuff",
    description: "Watercooler conversations",
    memberCount: 8,
    createdBy: "u1",
  },
  {
    id: "c5",
    name: "engineering-frontend",
    type: "private",
    workspaceId: "ws1",
    topic: "Frontend team discussions",
    description: "Frontend engineering private channel",
    memberCount: 3,
    createdBy: "u2",
  },
  {
    id: "c6",
    name: "general",
    type: "public",
    workspaceId: "ws2",
    topic: "Phoenix project updates",
    description: "Main channel for Project Phoenix",
    memberCount: 5,
    createdBy: "u8",
  },
  {
    id: "c7",
    name: "backend-api",
    type: "public",
    workspaceId: "ws2",
    topic: "API design and implementation",
    description: "Backend API discussions",
    memberCount: 3,
    createdBy: "u3",
  },
];

// Helper to get user by ID
export function getUserById(id: string): MockUser | undefined {
  return mockUsers.find((u) => u.id === id);
}

// Helper to get channels by workspace
export function getChannelsByWorkspace(workspaceId: string): MockChannel[] {
  return mockChannels.filter((c) => c.workspaceId === workspaceId);
}

// Helper to get messages for channel
export function getMessagesByChannel(channelId: string): MockMessage[] {
  const messages: MockMessage[] = [];
  
  // Generate realistic mock messages based on channel
  const channelMessages: Record<string, Array<{ userId: string; content: string; reactions?: MockReaction[]; replies?: MockMessage[] }>> = {
    c1: [
      {
        userId: "u1",
        content: "Welcome everyone to our new Slack workspace! :tada: Let's use this for all team communication.",
        reactions: [
          { id: "r1", emoji: "🎉", messageId: "m1", userId: "u2", userIds: ["u2", "u3", "u5"] },
          { id: "r2", emoji: "👍", messageId: "m1", userId: "u6", userIds: ["u6"] },
        ],
      },
      {
        userId: "u2",
        content: "Great idea Sarah! I've been looking for a better way to organize our dev communications.",
      },
      {
        userId: "u5",
        content: "Love the new workspace! I've uploaded the latest design mockups to #design for feedback.",
      },
      {
        userId: "u3",
        content: "Quick update on the API migration - we're about 70% done. Should be ready for testing by Friday.",
        reactions: [
          { id: "r3", emoji: "🔥", messageId: "m4", userId: "u1", userIds: ["u1", "u2", "u5", "u6"] },
        ],
        replies: [
          {
            id: "m4r1",
            content: "Awesome work Jordan! Let me know if you need any help with the remaining endpoints.",
            channelId: "c1",
            userId: "u6",
            createdAt: new Date(Date.now() - 1000 * 60 * 60 * 23).toISOString(),
            updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 23).toISOString(),
            user: mockUsers[5],
          },
          {
            id: "m4r2",
            content: "Will do! The auth endpoints are the trickiest part.",
            channelId: "c1",
            userId: "u3",
            createdAt: new Date(Date.now() - 1000 * 60 * 60 * 22).toISOString(),
            updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 22).toISOString(),
            user: mockUsers[2],
          },
        ],
      },
      {
        userId: "u6",
        content: "Has anyone seen the new React 19 features? The new compiler looks really promising for our performance issues.",
        reactions: [
          { id: "r4", emoji: "👀", messageId: "m5", userId: "u2", userIds: ["u2", "u5"] },
        ],
      },
      {
        userId: "u1",
        content: "Team lunch this Friday at 12:30! :pizza: Let me know who's coming so I can make a reservation.",
        reactions: [
          { id: "r5", emoji: "🍕", messageId: "m6", userId: "u2", userIds: ["u2", "u3", "u5", "u6", "u7"] },
          { id: "r6", emoji: "✅", messageId: "m6", userId: "u4", userIds: ["u4"] },
        ],
      },
      {
        userId: "u7",
        content: "I found a critical bug in the checkout flow. The payment validation isn't working correctly for international cards. I'll create a detailed issue in Jira.",
        reactions: [
          { id: "r7", emoji: "🚨", messageId: "m7", userId: "u1", userIds: ["u1"] },
        ],
        replies: [
          {
            id: "m7r1",
            content: "Thanks for catching that Lisa! Can you ping me the Jira link when it's ready?",
            channelId: "c1",
            userId: "u6",
            createdAt: new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString(),
            updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString(),
            user: mockUsers[5],
          },
        ],
      },
      {
        userId: "u2",
        content: "Just merged the new component library PR. We now have 40+ reusable components with full TypeScript support! Check it out: github.com/acme/components",
        reactions: [
          { id: "r8", emoji: "🚀", messageId: "m8", userId: "u1", userIds: ["u1", "u3", "u5", "u6", "u7"] },
          { id: "r9", emoji: "💯", messageId: "m8", userId: "u5", userIds: ["u5"] },
        ],
      },
      {
        userId: "u4",
        content: "FYI - Scheduled maintenance on the staging environment this Saturday at 2 AM. Downtime expected: ~30 minutes.",
      },
      {
        userId: "u5",
        content: "New design tokens are now available in Figma. I've also updated our Storybook with the latest color palette.",
        reactions: [
          { id: "r10", emoji: "🎨", messageId: "m10", userId: "u2", userIds: ["u2", "u5"] },
        ],
      },
    ],
    c2: [
      {
        userId: "u2",
        content: "Let's discuss our frontend architecture. I'm proposing we migrate to Next.js 15 with the App Router. Thoughts?",
        reactions: [
          { id: "r11", emoji: "👍", messageId: "m11", userId: "u6", userIds: ["u6", "u3"] },
        ],
      },
      {
        userId: "u6",
        content: "I've been using Next.js 15 on a side project. The App Router is solid, but there are some gotchas with server components. Happy to share my learnings.",
      },
      {
        userId: "u3",
        content: "From the backend perspective, the API routes in Next.js are straightforward. Just make sure we handle edge runtime properly.",
      },
      {
        userId: "u8",
        content: "Let's set up an architecture decision record (ADR) for this. @alexrivera can you draft one by end of week?",
      },
      {
        userId: "u2",
        content: "On it! I'll have the ADR ready by Thursday.",
      },
    ],
    c3: [
      {
        userId: "u5",
        content: "Here are the latest mockups for the dashboard redesign. Let me know what you think! [Figma link attached]",
        reactions: [
          { id: "r12", emoji: "❤️", messageId: "m16", userId: "u1", userIds: ["u1", "u2", "u6"] },
        ],
      },
      {
        userId: "u1",
        content: "These look fantastic Emma! The new data visualization components are exactly what we needed.",
      },
      {
        userId: "u2",
        content: "Quick question - what's the plan for responsive behavior on tablets? The sidebar layout might need some adjustments.",
        replies: [
          {
            id: "m18r1",
            content: "Good catch! I'm working on a collapsible sidebar pattern. Will share the prototype tomorrow.",
            channelId: "c3",
            userId: "u5",
            createdAt: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
            updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
            user: mockUsers[4],
          },
        ],
      },
    ],
    c4: [
      {
        userId: "u4",
        content: "Check out this hilarious bug I found today. The error message literally said 'Something went wrong somewhere somehow' :joy:",
        reactions: [
          { id: "r13", emoji: "😂", messageId: "m19", userId: "u1", userIds: ["u1", "u2", "u3", "u5", "u6", "u7", "u8"] },
        ],
      },
      {
        userId: "u7",
        content: "My cat just walked across my keyboard and somehow opened 47 Chrome tabs. How is that even possible?",
        reactions: [
          { id: "r14", emoji: "🐱", messageId: "m20", userId: "u5", userIds: ["u5", "u1", "u6"] },
          { id: "r15", emoji: "😂", messageId: "m20", userId: "u2", userIds: ["u2"] },
        ],
      },
      {
        userId: "u2",
        content: "Programming joke of the day: Why do programmers prefer dark mode? Because light attracts bugs! :bug:",
        reactions: [
          { id: "r16", emoji: "🤓", messageId: "m21", userId: "u3", userIds: ["u3", "u6", "u8"] },
        ],
      },
    ],
    c5: [
      {
        userId: "u2",
        content: "Frontend team standup notes from today: Component library migration is 80% complete. Performance improvements are showing 40% faster initial load times.",
      },
      {
        userId: "u6",
        content: "I finished the custom hook for data fetching. It handles caching, retries, and optimistic updates. PR is ready for review.",
      },
    ],
  };

  const channelMsgData = channelMessages[channelId] || [];
  
  channelMsgData.forEach((msgData, index) => {
    const now = Date.now();
    const timeOffset = (channelMsgData.length - index) * 1000 * 60 * 60 * 2; // 2 hours apart
    const createdAt = new Date(now - timeOffset).toISOString();
    
    const message: MockMessage = {
      id: `m${channelId}_${index + 1}`,
      content: msgData.content,
      channelId,
      userId: msgData.userId,
      createdAt,
      updatedAt: createdAt,
      user: getUserById(msgData.userId),
      reactions: msgData.reactions?.map((r) => ({
        ...r,
        userIds: r.userIds || [],
      })),
      replies: msgData.replies,
    };
    
    messages.push(message);
  });

  return messages;
}

// Search across messages
export function searchMessages(query: string): Array<{ message: MockMessage; channelName: string }> {
  const results: Array<{ message: MockMessage; channelName: string }> = [];
  const lowerQuery = query.toLowerCase();

  for (const channel of mockChannels) {
    const messages = getMessagesByChannel(channel.id);
    for (const msg of messages) {
      if (msg.content.toLowerCase().includes(lowerQuery)) {
        results.push({ message: { ...msg, channelId: channel.id }, channelName: channel.name });
      }
    }
  }

  return results;
}
