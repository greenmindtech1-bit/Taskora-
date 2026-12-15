import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Profile from "@/components/Profile";

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // RLS limits every count to this user's own rows.
  const [lists, items, done] = await Promise.all([
    supabase.from("lists").select("id", { count: "exact", head: true }),
    supabase.from("items").select("id", { count: "exact", head: true }),
    supabase.from("items").select("id", { count: "exact", head: true }).eq("is_completed", true),
  ]);
  const since = new Date(user.created_at).toLocaleDateString("en-GB", {
    day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  });

  return <Profile email={user.email ?? ""} since={since} lists={lists.count ?? 0}
    tasks={items.count ?? 0} done={done.count ?? 0} />;
}
