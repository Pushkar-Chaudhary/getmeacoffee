import "server-only";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { getAuthOptions } from "./auth";
import { connectToDatabase } from "./db";
import { User, type IUser } from "@/models/User";

export interface AuthenticatedContext {
  user: IUser;
}

export async function getOptionalSession() {
  try {
    const session = await getServerSession(getAuthOptions());
    if (!session?.user?.id) {
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export async function getAuthenticatedUserOrNull(): Promise<IUser | null> {
  const session = await getOptionalSession();
  if (!session?.user?.id) {
    return null;
  }

  await connectToDatabase();
  const user = await User.findById(session.user.id);
  if (!user || user.accountStatus === "disabled") {
    return null;
  }
  return user;
}

export async function requireAuthenticatedUser(): Promise<IUser> {
  const user = await getAuthenticatedUserOrNull();
  if (!user) {
    redirect("/login");
  }
  return user;
}

export async function requireAdminUser(): Promise<IUser> {
  const user = await getAuthenticatedUserOrNull();
  if (!user) {
    redirect("/login");
  }
  if (user.role !== "admin") {
    redirect("/dashboard");
  }
  return user;
}
