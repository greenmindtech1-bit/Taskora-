"use client";

import { useEffect, useState } from "react";
import { BookOpen, CheckCircle2, ListChecks, Pencil, Plus, Sprout } from "lucide-react";

const STEPS = [
  { icon: Sprout, title: "Welcome to Taskora", body: "A simple place to keep your to-dos. This 30-second tour shows you how it works." },
  { icon: ListChecks, title: "1. Create a list", body: "Lists group related tasks, like Work or Shopping. Click Create List, name it, and it appears under My Lists. Click any list to open it." },
  { icon: Plus, title: "2. Add tasks", body: "Type in the “Add a new task…” box and press Add or Enter. Use the pencil to edit a task and the bin to delete it." },
  { icon: CheckCircle2, title: "3. Tick them off", body: "Click the checkbox to mark a task done. It turns green and is struck through. Click again to reopen it. The progress bar and open-task counts update on their own." },
  { icon: Pencil, title: "4. Manage your lists", body: "Use Rename or Delete at the top of a list. Deleting asks you to confirm first. Your lists are private to your account and follow you to any device." },
  { icon: BookOpen, title: "You're all set", body: "Open My Profile from the top-right menu to see your stats or change your password. Choose How to use any time to see this tour again." },
];

export default function Tour({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState(0);
  const last = step === STEPS.length - 1;
  const { icon: Icon, title, body } = STEPS[step];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/50 p-4">
      <div role="dialog" aria-modal="true" aria-label="Taskora quick tour"
        className="w-full max-w-md rounded-2xl bg-white p-7 text-center shadow-2xl">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-mint text-brand">
          <Icon className="h-8 w-8" />
        </div>
        <h2 className="mt-4 text-2xl font-bold text-navy">{title}</h2>
        <p className="mt-2 min-h-[5.5rem] text-slate-600">{body}</p>

        <div className="mt-2 flex justify-center gap-1.5" aria-hidden="true">
          {STEPS.map((_, i) => (
            <span key={i} className={`h-2 rounded-full transition-all ${i === step ? "w-6 bg-brand" : "w-2 bg-slate-300"}`} />
          ))}
        </div>

        <div className="mt-6 flex items-center justify-between">
          <button onClick={onClose} className="text-sm font-medium text-slate-500 hover:text-navy">
            {last ? "Close" : "Skip tour"}
          </button>
          <div className="flex gap-2">
            {step > 0 && (
              <button onClick={() => setStep(step - 1)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50">Back</button>
            )}
            <button autoFocus onClick={() => (last ? onClose() : setStep(step + 1))}
              className="rounded-lg bg-brand px-5 py-2 text-sm font-semibold text-white hover:bg-brand-dark">
              {last ? "Get started" : "Next"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
