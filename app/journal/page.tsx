import { redirect } from "next/navigation";
import { CATEGORIES, STYLES, listEntries } from "@/lib/entries";
import { currentUser } from "@/lib/users";
import Journal from "./Journal";

export const dynamic = "force-dynamic";

export default async function JournalPage() {
  const user = await currentUser();
  if (!user) redirect("/");
  const entries = await listEntries(user.id);
  return <Journal user={user} initialEntries={entries} categories={CATEGORIES} styles={STYLES} />;
}
