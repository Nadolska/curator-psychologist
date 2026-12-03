import { redirect } from "next/navigation";
import { CATEGORIES, STYLES, listEntries } from "@/lib/entries";
import { currentUser } from "@/lib/users";
import Journal from "./Journal";

export const dynamic = "force-dynamic";

export default async function JournalPage() {
  const user = await currentUser();
  if (!user) redirect("/");
  const entries = await listEntries(user.id);
  const aiEnabled = Boolean(process.env.ANTHROPIC_API_KEY || process.env.AI_GATEWAY_API_KEY);
  return (
    <Journal user={user} initialEntries={entries} categories={CATEGORIES} styles={STYLES} aiEnabled={aiEnabled} />
  );
}
