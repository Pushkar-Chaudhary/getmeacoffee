import { notFound, permanentRedirect } from "next/navigation";
import { connection } from "next/server";
import type { ReactNode } from "react";
import { Suspense } from "react";
import { isValidUsernameFormat, normalizeUsername } from "@/lib/format";

async function LegacyUsernameRedirect({
  paramsPromise,
}: {
  paramsPromise: Promise<{ username: string }>;
}): Promise<ReactNode> {
  await connection();
  const { username } = await paramsPromise;
  const clean = normalizeUsername(username);
  if (!isValidUsernameFormat(clean)) {
    notFound();
  }
  permanentRedirect(`/creator/${clean}`);
}

export default function LegacyUsernamePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <LegacyUsernameRedirect paramsPromise={params} />
    </Suspense>
  );
}
