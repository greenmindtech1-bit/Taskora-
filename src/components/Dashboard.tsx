"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BookOpen, Check, CheckCircle2, ChevronDown, Info, Leaf, ListChecks, LogOut, Pencil, Plus, Sprout, Trash2, User, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import Tour from "@/components/Tour";

type Item = { id: string; list_id: string; title: string; is_completed: boolean; created_at: string };
type List = { id: string; name: string; created_at: string; items: Item[] };
type Modal = "create" | "rename" | "delete" | null;

const byDate = (a: { created_at: string }, b: { created_at: string }) => a.created_at.localeCompare(b.created_at);
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;

export default function Dashboard({ userId, email }: { userId: string; email: string }) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [lists, setLists] = useState<List[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modal, setModal] = useState<Modal>(null);
  const [modalText, setModalText] = useState("");
  const [newTask, setNewTask] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [tourOpen, setTourOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuItem = "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium hover:bg-slate-100";

  // Show the tour once per user per browser; the "How to use" links reopen it.
  useEffect(() => {
    try {
      if (!localStorage.getItem(`taskora_tour_${userId}`)) setTourOpen(true);
    } catch {}
  }, [userId]);

  function closeTour() {
    setTourOpen(false);
    try {
      localStorage.setItem(`taskora_tour_${userId}`, "1");
    } catch {}
  }

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from("lists")
      .select("id,name,created_at,items(id,list_id,title,is_completed,created_at)")
      .order("created_at", { ascending: true });
    if (error) setError("Could not load your lists. Refresh to try again.");
    else {
      const rows = (data as List[]).map((l) => ({ ...l, items: [...l.items].sort(byDate) }));
      setLists(rows);
      setSelectedId((cur) => (cur && rows.some((r) => r.id === cur) ? cur : rows[0]?.id ?? null));
    }
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    load();
  }, [load]);

  const selected = lists.find((l) => l.id === selectedId) ?? null;
  const total = selected?.items.length ?? 0;
  const done = selected?.items.filter((i) => i.is_completed).length ?? 0;
  const open = total - done;
  const percent = total ? Math.round((done / total) * 100) : 0;
  const displayName = email.split("@")[0] || "there";
  const initials = displayName.slice(0, 2).toUpperCase();

  const patchList = (id: string, fn: (l: List) => List) =>
    setLists((ls) => ls.map((l) => (l.id === id ? fn(l) : l)));

  async function signOut() {
    await supabase.auth.signOut();
    router.replace("/login");
    router.refresh();
  }

  function openModal(type: Modal) {
    setError("");
    setModalText(type === "rename" ? selected?.name ?? "" : "");
    setModal(type);
  }

  async function submitModal(e?: React.FormEvent) {
    e?.preventDefault();
    const name = modalText.trim();
    if (modal === "create" || modal === "rename") {
      if (!name) return setError("Enter a list name.");
      if (name.length > 100) return setError("List names can be up to 100 characters.");
    }
    setError("");
    if (modal === "create") {
      const { data, error } = await supabase
        .from("lists").insert({ name, user_id: userId }).select("id,name,created_at").single();
      if (error) return setError("Could not create the list.");
      setLists((ls) => [...ls, { ...data, items: [] }]);
      setSelectedId(data.id);
    } else if (modal === "rename" && selected) {
      const { error } = await supabase.from("lists").update({ name }).eq("id", selected.id);
      if (error) return setError("Could not rename the list.");
      patchList(selected.id, (l) => ({ ...l, name }));
    } else if (modal === "delete" && selected) {
      const { error } = await supabase.from("lists").delete().eq("id", selected.id);
      if (error) return setError("Could not delete the list.");
      const rest = lists.filter((l) => l.id !== selected.id);
      setLists(rest);
      setSelectedId(rest[0]?.id ?? null);
    }
    setModal(null);
  }

  async function addTask(e: React.FormEvent) {
    e.preventDefault();
    const title = newTask.trim();
    if (!selected) return;
    if (!title) return setError("Enter a task before adding it.");
    if (title.length > 300) return setError("Tasks can be up to 300 characters.");
    setError("");
    const { data, error } = await supabase
      .from("items").insert({ list_id: selected.id, title })
      .select("id,list_id,title,is_completed,created_at").single();
    if (error) return setError("Could not add the task.");
    patchList(selected.id, (l) => ({ ...l, items: [...l.items, data] }));
    setNewTask("");
  }

  async function toggleTask(item: Item) {
    const { error } = await supabase.from("items").update({ is_completed: !item.is_completed }).eq("id", item.id);
    if (error) return setError("Could not update the task.");
    patchList(item.list_id, (l) => ({
      ...l, items: l.items.map((i) => (i.id === item.id ? { ...i, is_completed: !i.is_completed } : i)),
    }));
  }

  async function saveEdit(item: Item) {
    const title = editText.trim();
    if (!title) return setError("A task can't be empty.");
    if (title.length > 300) return setError("Tasks can be up to 300 characters.");
    const { error } = await supabase.from("items").update({ title }).eq("id", item.id);
    if (error) return setError("Could not save the task.");
    patchList(item.list_id, (l) => ({ ...l, items: l.items.map((i) => (i.id === item.id ? { ...i, title } : i)) }));
    setEditingId(null);
    setError("");
  }

  async function deleteTask(item: Item) {
    const { error } = await supabase.from("items").delete().eq("id", item.id);
    if (error) return setError("Could not delete the task.");
    patchList(item.list_id, (l) => ({ ...l, items: l.items.filter((i) => i.id !== item.id) }));
  }

  const btnGhost = "flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition-colors";

  return (
    <div className="min-h-screen md:flex">
      {/* Sidebar (top bar on mobile) */}
      <aside className="flex items-center justify-between bg-gradient-to-b from-brand to-brand-dark px-4 py-3 text-white md:sticky md:top-0 md:h-screen md:w-64 md:shrink-0 md:flex-col md:items-stretch md:justify-start md:p-5">
        <div className="flex items-center gap-2.5">
          <Leaf className="h-8 w-8 text-fresh" />
          <div>
            <p className="text-xl font-bold leading-none">Taskora</p>
            <p className="mt-1 text-xs text-white/80">by GreenMind Technologies</p>
          </div>
        </div>
        <nav className="mt-8 hidden space-y-1.5 md:block">
          <span className="flex items-center gap-3 rounded-xl bg-fresh/90 px-4 py-3 font-semibold text-white">
            <ListChecks className="h-5 w-5" /> My Lists
          </span>
          <Link href="/profile" className="flex items-center gap-3 rounded-xl px-4 py-3 font-medium text-white/90 hover:bg-white/10">
            <User className="h-5 w-5" /> My Profile
          </Link>
          <button onClick={() => setTourOpen(true)}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left font-medium text-white/90 hover:bg-white/10">
            <BookOpen className="h-5 w-5" /> How to use
          </button>
        </nav>
        <div className="md:mt-auto">
          <p className="mb-3 hidden truncate text-sm text-white/80 md:block" title={email}>{email}</p>
          <button onClick={signOut} aria-label="Log out"
            className="flex items-center justify-center gap-2 rounded-xl border border-white/60 px-3 py-2 text-sm font-medium hover:bg-white/10 md:w-full md:py-2.5">
            <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">Log Out</span>
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 space-y-5 p-4 md:p-6">
        <header className="flex justify-end">
          <div className="relative">
            <button onClick={() => setMenuOpen((o) => !o)} aria-haspopup="menu" aria-expanded={menuOpen}
              aria-label="Account menu" className="flex items-center gap-1.5 rounded-full p-1 hover:bg-slate-100">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">{initials}</span>
              <ChevronDown className="h-4 w-4" />
            </button>
            {menuOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                <div role="menu" className="absolute right-0 z-20 mt-2 w-48 rounded-xl border border-slate-200 bg-white p-1 shadow-lg">
                  <Link href="/profile" role="menuitem" className={menuItem}><User className="h-4 w-4" /> My Profile</Link>
                  <button role="menuitem" onClick={() => { setMenuOpen(false); setTourOpen(true); }} className={menuItem}>
                    <BookOpen className="h-4 w-4" /> How to use
                  </button>
                  <button role="menuitem" onClick={signOut} className={menuItem}><LogOut className="h-4 w-4" /> Log Out</button>
                </div>
              </>
            )}
          </div>
        </header>

        {/* Welcome banner */}
        <section className="flex items-center gap-4 rounded-2xl bg-gradient-to-r from-mint to-white px-6 py-5">
          <Sprout className="h-12 w-12 shrink-0 text-brand" />
          <div className="min-w-0">
            <h1 className="truncate text-xl font-bold md:text-2xl">Welcome back, {displayName}!</h1>
            <p className="text-slate-600">Stay organised and get more done with Taskora.</p>
          </div>
        </section>

        {error && !modal && (
          <p role="alert" className="flex items-center justify-between rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-700">
            {error}
            <button onClick={() => setError("")} aria-label="Dismiss"><X className="h-4 w-4" /></button>
          </p>
        )}

        <div className="grid gap-5 lg:grid-cols-[340px_1fr]">
          {/* My Lists */}
          <section className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold">My Lists</h2>
              <button onClick={() => openModal("create")}
                className="flex items-center gap-1.5 rounded-lg bg-brand px-3.5 py-2 text-sm font-semibold text-white hover:bg-brand-dark">
                <Plus className="h-4 w-4" /> Create List
              </button>
            </div>
            {loading ? (
              <p className="py-8 text-center text-slate-500">Loading your lists…</p>
            ) : lists.length === 0 ? (
              <p className="py-8 text-center text-slate-500">No lists yet. Create your first list to get started.</p>
            ) : (
              <ul className="space-y-2.5">
                {lists.map((l) => {
                  const openCount = l.items.filter((i) => !i.is_completed).length;
                  const active = l.id === selectedId;
                  return (
                    <li key={l.id}>
                      <button onClick={() => setSelectedId(l.id)} aria-current={active}
                        className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
                          active ? "border-fresh border-l-4 bg-mint" : "border-slate-200 hover:bg-slate-50"}`}>
                        <CheckCircle2 className={`h-7 w-7 shrink-0 ${active ? "text-brand" : "text-navy/60"}`} />
                        <span className="min-w-0">
                          <span className="block truncate font-semibold">{l.name}</span>
                          <span className="text-sm text-slate-500">{plural(openCount, "open task")}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Selected list */}
          <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5">
            {!selected ? (
              loading ? null : lists.length === 0 ? (
              <div className="py-10 text-center">
                <Sprout className="mx-auto h-12 w-12 text-brand" />
                <h2 className="mt-3 text-xl font-bold">Let’s get you started</h2>
                <ol className="mx-auto mt-4 max-w-sm list-inside list-decimal space-y-1.5 text-left text-slate-700">
                  <li>Click <b>Create List</b> and name it, for example “Work”.</li>
                  <li>Add your tasks in the box at the top of the list.</li>
                  <li>Tick a task when it’s done. Click again to reopen it.</li>
                </ol>
                <button onClick={() => openModal("create")}
                  className="mt-5 rounded-lg bg-brand px-5 py-2.5 font-semibold text-white hover:bg-brand-dark">
                  Create your first list
                </button>
              </div>
            ) : (
              <p className="py-16 text-center text-slate-500">Select a list to see its tasks.</p>
            )
            ) : (
              <>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate text-2xl font-bold">{selected.name}</h2>
                    <p className="text-slate-500">{open} of {total} tasks remaining</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => openModal("rename")} className={`${btnGhost} border-slate-300 hover:bg-slate-50`}>
                      <Pencil className="h-4 w-4" /> Rename
                    </button>
                    <button onClick={() => openModal("delete")} className={`${btnGhost} border-red-300 text-red-600 hover:bg-red-50`}>
                      <Trash2 className="h-4 w-4" /> Delete
                    </button>
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-4">
                  <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-200" role="progressbar"
                    aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
                    <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${percent}%` }} />
                  </div>
                  <span className="whitespace-nowrap text-sm font-medium">{percent}% Complete</span>
                </div>

                <form onSubmit={addTask} className="mt-5 flex gap-2">
                  <input value={newTask} onChange={(e) => setNewTask(e.target.value)} maxLength={300}
                    placeholder="Add a new task…" aria-label="New task"
                    className="min-w-0 flex-1 rounded-lg border border-slate-300 px-4 py-2.5 placeholder:text-slate-400 focus:border-brand focus:outline-none" />
                  <button type="submit" className="rounded-lg bg-brand px-5 font-semibold text-white hover:bg-brand-dark">Add</button>
                </form>

                <ul className="mt-5 space-y-2">
                  {selected.items.length === 0 && (
                    <li className="py-6 text-center text-slate-500">No tasks yet. Add your first task above.</li>
                  )}
                  {selected.items.map((item) => (
                    <li key={item.id}
                      className={`flex items-center gap-3 rounded-xl border px-4 py-3 ${
                        item.is_completed ? "border-mint bg-mint/70" : "border-slate-200 bg-white"}`}>
                      <button onClick={() => toggleTask(item)} role="checkbox" aria-checked={item.is_completed}
                        aria-label={item.is_completed ? "Reopen task" : "Mark task complete"}
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 ${
                          item.is_completed ? "border-brand bg-brand text-white" : "border-slate-400 bg-white"}`}>
                        {item.is_completed && <Check className="h-4 w-4" strokeWidth={3} />}
                      </button>

                      {editingId === item.id ? (
                        <>
                          <input autoFocus value={editText} maxLength={300} aria-label="Edit task"
                            onChange={(e) => setEditText(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") saveEdit(item);
                              if (e.key === "Escape") setEditingId(null);
                            }}
                            className="min-w-0 flex-1 rounded-md border border-brand px-2 py-1 focus:outline-none" />
                          <button onClick={() => saveEdit(item)} aria-label="Save task" className="text-brand"><Check className="h-5 w-5" /></button>
                          <button onClick={() => setEditingId(null)} aria-label="Cancel edit" className="text-slate-500"><X className="h-5 w-5" /></button>
                        </>
                      ) : (
                        <>
                          <span className={`min-w-0 flex-1 break-words ${item.is_completed ? "text-slate-500 line-through" : "font-medium"}`}>
                            {item.title}
                          </span>
                          <button onClick={() => { setEditingId(item.id); setEditText(item.title); setError(""); }}
                            aria-label="Edit task" className="text-navy/70 hover:text-navy"><Pencil className="h-5 w-5" /></button>
                          <button onClick={() => deleteTask(item)} aria-label="Delete task"
                            className="text-red-600 hover:text-red-700"><Trash2 className="h-5 w-5" /></button>
                        </>
                      )}
                    </li>
                  ))}
                </ul>

                <p className="mt-5 flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900">
                  <Info className="h-5 w-5 shrink-0 text-blue-600" />
                  You have {open} open {open === 1 ? "task" : "tasks"} out of {total} total.
                </p>
              </>
            )}
          </section>
        </div>
      </main>

      {tourOpen && <Tour onClose={closeTour} />}

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/40 p-4" onClick={() => setModal(null)}>
          <form onSubmit={submitModal} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true"
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold">
              {modal === "create" ? "Create a list" : modal === "rename" ? "Rename list" : "Delete this list?"}
            </h3>
            {modal === "delete" ? (
              <p className="mt-2 text-slate-600">
                “{selected?.name}” and all {plural(total, "task")} in it will be permanently deleted.
              </p>
            ) : (
              <input autoFocus value={modalText} onChange={(e) => setModalText(e.target.value)} maxLength={100}
                placeholder="List name" aria-label="List name"
                className="mt-4 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 focus:border-brand focus:outline-none" />
            )}
            {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setModal(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50">Cancel</button>
              <button type="submit"
                className={`rounded-lg px-4 py-2 text-sm font-semibold text-white ${
                  modal === "delete" ? "bg-red-600 hover:bg-red-700" : "bg-brand hover:bg-brand-dark"}`}>
                {modal === "create" ? "Create list" : modal === "rename" ? "Save name" : "Delete list"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
