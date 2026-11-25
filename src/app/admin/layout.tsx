import type { Metadata } from "next";
import { signOut } from "@/auth";
import { AdminShell, type AdminNavItem } from "@/components/dub/AdminShell";
import { requireUser } from "@/lib/permissions";

export const metadata: Metadata = { title: { default: "Dashboard", template: "%s | Dashboard" } };
export const dynamic = "force-dynamic";

const ALL = ["ADMIN", "EDITOR", "WRITER"];
const NAV: (AdminNavItem & { roles: string[] })[] = [
  { href: "/admin", label: "Overview", icon: "home", group: "Workspace", roles: ALL },
  { href: "/notes", label: "Carrie notebook", icon: "note", group: "Workspace", roles: ALL },
  { href: "/notes/studio", label: "Paper & Article Studio", icon: "pen", group: "Workspace", roles: ALL },
  { href: "/admin/articles", label: "Articles", icon: "doc", group: "Publish", roles: ALL },
  { href: "/admin/media", label: "Media", icon: "image", group: "Publish", roles: ALL },
  { href: "/admin/categories", label: "Categories", icon: "tag", group: "Publish", roles: ["ADMIN", "EDITOR"] },
  { href: "/admin/homepage", label: "Homepage layout", icon: "layout", group: "Site", roles: ["ADMIN", "EDITOR"] },
  { href: "/", label: "View site", icon: "globe", group: "Site", roles: ALL },
  { href: "/admin/users", label: "Users", icon: "users", group: "Site", roles: ["ADMIN"] },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();

  async function signOutAction() {
    "use server";
    await signOut({ redirectTo: "/login" });
  }

  return (
    <AdminShell
      nav={NAV.filter((n) => n.roles.includes(user.role)).map((n) => ({ href: n.href, label: n.label, icon: n.icon, group: n.group }))}
      user={{ name: user.name ?? "You", role: user.role }}
      signOutAction={signOutAction}
    >
      {children}
    </AdminShell>
  );
}
