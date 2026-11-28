import { redirect } from "next/navigation";
import { auth } from "@/auth";

export type Role = "ADMIN" | "EDITOR" | "WRITER" | "REVIEWER" | "MEMBER";

/** Require a signed-in user (optionally with one of the given roles). */
export async function requireUser(roles?: Role[]) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (roles && !roles.includes(session.user.role)) redirect("/admin");
  return session.user;
}

export const canPublish = (role: Role) => role === "ADMIN" || role === "EDITOR";
