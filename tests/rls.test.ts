// Live Row Level Security check. Skipped unless RLS_TEST=1 and the Supabase env vars are set.
// Needs "Confirm email" switched off in Supabase. It leaves two throwaway users in Auth > Users.
import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const enabled = process.env.RLS_TEST === "1" && Boolean(url) && Boolean(key);
const domain = process.env.RLS_TEST_DOMAIN ?? "example.com";

describe.skipIf(!enabled)("Row Level Security", () => {
  async function newUser(tag: string) {
    const client = createClient(url!, key!, { auth: { persistSession: false } });
    const { data, error } = await client.auth.signUp({
      email: `rls-${tag}-${Date.now()}@${domain}`,
      password: `Passw0rd-${Date.now()}`,
    });
    if (error || !data.session) throw new Error(`Sign-up failed or email confirmation is on: ${error?.message ?? "no session"}`);
    return client;
  }

  it("keeps one user's lists and items private", async () => {
    const a = await newUser("a");
    const b = await newUser("b");

    const { data: list } = await a.from("lists").insert({ name: "A private list" }).select().single();
    const { data: item } = await a.from("items").insert({ list_id: list!.id, title: "secret" }).select().single();

    expect((await b.from("lists").select("id").eq("id", list!.id)).data).toEqual([]);
    expect((await b.from("items").select("id").eq("id", item!.id)).data).toEqual([]);

    await b.from("lists").update({ name: "hacked" }).eq("id", list!.id);
    await b.from("lists").delete().eq("id", list!.id);
    const stillThere = await a.from("lists").select("name").eq("id", list!.id).single();
    expect(stillThere.data?.name).toBe("A private list");

    const intruder = await b.from("items").insert({ list_id: list!.id, title: "intruder" });
    expect(intruder.error).not.toBeNull();

    await a.from("lists").delete().eq("id", list!.id);
  });
});
