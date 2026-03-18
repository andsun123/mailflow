export type Label = "hiring" | "important" | "newsletter" | "investor" | "customer" | "team";

export interface Email {
  id: string;
  from: { name: string; email: string };
  to: string;
  subject: string;
  preview: string;
  body: string;
  date: string;
  read: boolean;
  starred: boolean;
  labels: Label[];
  threadId: string;
  replied: boolean;
}

export interface Snippet {
  id: string;
  name: string;
  shortcut: string;
  body: string;
}

export interface Workflow {
  id: string;
  name: string;
  inbox: Label;
  trigger: string;
  action: string;
  enabled: boolean;
  matchCount: number;
}

export const emails: Email[] = [
  {
    id: "1", threadId: "t1",
    from: { name: "Sarah Chen", email: "sarah@techcorp.com" },
    to: "andrew@sunandrewd.com",
    subject: "Senior Engineer Application – following up",
    preview: "Hi, I wanted to follow up on my application from last week. I'm very excited about the opportunity...",
    body: `Hi,\n\nI wanted to follow up on my application from last week. I'm very excited about the opportunity and would love to chat about the role.\n\nI have 6 years of experience in fintech and recently shipped a payments infrastructure product used by 50+ companies.\n\nBest,\nSarah`,
    date: "2026-03-17T22:30:00Z", read: false, starred: true, labels: ["hiring"], replied: false,
  },
  {
    id: "2", threadId: "t2",
    from: { name: "Marcus Reed", email: "marcus@vcfund.com" },
    to: "andrew@sunandrewd.com",
    subject: "Re: ACHFlow – interested in learning more",
    preview: "Daniel, thanks for reaching out. We've been watching the B2B payments space closely and think there's a real gap...",
    body: `Daniel,\n\nThanks for reaching out. We've been watching the B2B payments space closely and think there's a real gap in ACH reconciliation tooling.\n\nWould love to set up a 30-minute call this week. What does your schedule look like?\n\nMarcus\nPartner, Reed Ventures`,
    date: "2026-03-17T20:15:00Z", read: false, starred: true, labels: ["investor", "important"], replied: false,
  },
  {
    id: "3", threadId: "t3",
    from: { name: "Jordan Kim", email: "jordan@startup.io" },
    to: "andrew@sunandrewd.com",
    subject: "Question about ACHFlow pricing",
    preview: "Hey, we're a Series A SaaS company doing about $2M ARR. Our billing ops are a mess and we're spending...",
    body: `Hey,\n\nWe're a Series A SaaS company doing about $2M ARR. Our billing ops are a mess and we're spending ~$90k/year on a dedicated AR person.\n\nCan you walk me through pricing? We'd want to connect Stripe + QuickBooks + our bank (SVB).\n\nJordan`,
    date: "2026-03-17T18:00:00Z", read: true, starred: false, labels: ["customer", "important"], replied: true,
  },
  {
    id: "4", threadId: "t4",
    from: { name: "Alex Patel", email: "alex@designco.com" },
    to: "andrew@sunandrewd.com",
    subject: "Full-Stack Engineer – Application",
    preview: "I came across your job post and I'm very interested. I've been building developer tools for the last 4 years...",
    body: `Hi,\n\nI came across your job post and I'm very interested. I've been building developer tools for the last 4 years at two YC companies.\n\nI'd love to schedule a chat. My resume is attached.\n\nAlex`,
    date: "2026-03-17T15:45:00Z", read: true, starred: false, labels: ["hiring"], replied: false,
  },
  {
    id: "5", threadId: "t5",
    from: { name: "Substack", email: "no-reply@substack.com" },
    to: "andrew@sunandrewd.com",
    subject: "New post: The future of B2B payments",
    preview: "This week's edition covers why enterprise ACH is broken and what the next generation of payment infra looks like...",
    body: `This week's edition covers why enterprise ACH is broken and what the next generation of payment infra looks like. Read on →`,
    date: "2026-03-17T10:00:00Z", read: true, starred: false, labels: ["newsletter"], replied: false,
  },
  {
    id: "6", threadId: "t6",
    from: { name: "Priya Nair", email: "priya@ycbatch.com" },
    to: "andrew@sunandrewd.com",
    subject: "Re: Intro – ACHFlow x PaymentCo partnership?",
    preview: "Daniel! Great to hear from you. We're definitely interested in exploring a partnership. Our customers keep asking...",
    body: `Daniel!\n\nGreat to hear from you. We're definitely interested in exploring a partnership. Our customers keep asking for better ACH tooling and we've been looking for a solution to recommend.\n\nLet's get on a call. I'm free Thu/Fri this week.\n\nPriya`,
    date: "2026-03-16T19:30:00Z", read: false, starred: true, labels: ["important", "customer"], replied: false,
  },
  {
    id: "7", threadId: "t7",
    from: { name: "David Wu", email: "david@techtalent.com" },
    to: "andrew@sunandrewd.com",
    subject: "Senior Product Designer – Interest",
    preview: "Hi, I heard about ACHFlow through a mutual connection. I've been designing fintech products for 5 years...",
    body: `Hi,\n\nI heard about ACHFlow through a mutual connection. I've been designing fintech products for 5 years, most recently at Brex.\n\nWould love to learn more about the design role.\n\nDavid`,
    date: "2026-03-16T14:00:00Z", read: true, starred: false, labels: ["hiring"], replied: false,
  },
  {
    id: "8", threadId: "t8",
    from: { name: "Team Notion", email: "team@notion.so" },
    to: "andrew@sunandrewd.com",
    subject: "Your weekly Notion digest",
    preview: "Here's what's been updated in your workspace this week...",
    body: `Here's what's been updated in your workspace this week. 3 pages updated, 1 new comment.`,
    date: "2026-03-16T09:00:00Z", read: true, starred: false, labels: ["newsletter"], replied: false,
  },
];

export const snippets: Snippet[] = [
  {
    id: "s1", name: "Hiring – Schedule Interview",
    shortcut: "/hi",
    body: `Thanks for reaching out! I'd love to learn more about your background.\n\nCan you share a link to your calendar so we can find a time that works?\n\nLooking forward to chatting!`,
  },
  {
    id: "s2", name: "Hiring – Not Moving Forward",
    shortcut: "/hn",
    body: `Thank you so much for your interest in ACHFlow. After careful consideration, we've decided to move forward with other candidates whose experience more closely matches what we're looking for right now.\n\nWe'll keep your information on file and reach out if something comes up.\n\nBest of luck!`,
  },
  {
    id: "s3", name: "Investor – Intro Reply",
    shortcut: "/iv",
    body: `Thanks for the note — really glad this is on your radar.\n\nI'd love to share what we're building and get your perspective. Happy to do a quick 20-minute call this week.\n\nHere's my calendar: [LINK]`,
  },
  {
    id: "s4", name: "Customer – Pricing",
    shortcut: "/cp",
    body: `Great question on pricing. We're currently in early access so we're doing custom pricing based on invoice volume.\n\nFor a company at your stage, we're typically looking at $500-1500/month depending on usage. Happy to walk you through a demo and give you an exact quote.\n\nWhen's a good time to connect?`,
  },
];

export const workflows: Workflow[] = [
  {
    id: "w1",
    name: "Auto-draft hiring responses",
    inbox: "hiring",
    trigger: "New email received in Hiring inbox",
    action: "Auto-draft reply using /hi snippet",
    enabled: true,
    matchCount: 12,
  },
  {
    id: "w2",
    name: "Flag urgent investor emails",
    inbox: "investor",
    trigger: "Email contains 'term sheet', 'offer', or 'deadline'",
    action: "Mark as urgent + send push notification",
    enabled: true,
    matchCount: 3,
  },
  {
    id: "w3",
    name: "Customer pricing auto-draft",
    inbox: "customer",
    trigger: "Email contains 'pricing', 'cost', or 'how much'",
    action: "Auto-draft reply using /cp snippet",
    enabled: true,
    matchCount: 7,
  },
  {
    id: "w4",
    name: "Newsletter auto-archive",
    inbox: "newsletter",
    trigger: "Any email in Newsletter inbox",
    action: "Auto-archive after 24 hours",
    enabled: false,
    matchCount: 45,
  },
];

export const SPLIT_INBOXES: { label: Label; display: string; color: string }[] = [
  { label: "important", display: "Important", color: "text-yellow-500" },
  { label: "hiring", display: "Hiring", color: "text-blue-500" },
  { label: "investor", display: "Investors", color: "text-green-500" },
  { label: "customer", display: "Customers", color: "text-purple-500" },
  { label: "newsletter", display: "Newsletters", color: "text-gray-400" },
];

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date("2026-03-18");
  const diff = now.getTime() - date.getTime();
  const hours = diff / (1000 * 60 * 60);
  if (hours < 24) {
    return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  }
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
