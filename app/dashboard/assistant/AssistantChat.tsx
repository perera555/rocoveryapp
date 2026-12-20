"use client";

import { useState } from "react";
import Link from "next/link";
import { detect, classify, followUpQuestions } from "@/lib/recovery/assistant";
import type { Language } from "@/lib/recovery/types";

interface Msg { role: "user" | "assistant"; text: string; followUps?: string[] }

const EXAMPLES = [
  "Someone stole my Facebook account and changed the password.",
  "Facebook sends codes to another email I don't recognise.",
  "My account has been inaccessible for four years and I still have my original email.",
];

export default function AssistantChat() {
  const [lang, setLang] = useState<Language>("EN");
  const [input, setInput] = useState("");
  const [msgs, setMsgs] = useState<Msg[]>([
    { role: "assistant", text: "Hi — tell me what happened to your account and I'll help you plan the recovery." },
  ]);

  const send = (text: string) => {
    const t = text.trim();
    if (!t) return;
    const d = detect(t);
    const reply = classify(d, lang);
    const followUps = followUpQuestions(d, lang);
    setMsgs((m) => [
      ...m,
      { role: "user", text: t },
      { role: "assistant", text: reply, followUps },
    ]);
    setInput("");
  };

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm text-ink-dim">Conversation</span>
        <select className="input w-auto py-1 text-sm" value={lang} onChange={(e) => setLang(e.target.value as Language)}>
          <option value="EN">English</option>
          <option value="SI">සිංහල</option>
          <option value="TA">தமிழ்</option>
        </select>
      </div>

      <div className="space-y-3 max-h-[46vh] overflow-y-auto pr-1">
        {msgs.map((m, i) => (
          <div key={i} className={m.role === "user" ? "text-right" : ""}>
            <div className={`inline-block rounded-2xl px-4 py-2 text-sm max-w-[85%] ${m.role === "user" ? "bg-gold-500 text-[#1a1405]" : "bg-navy-800 text-ink"}`}>
              {m.text}
            </div>
            {m.followUps && m.followUps.length > 0 && (
              <ul className="text-xs text-ink-dim mt-2 list-disc pl-5 space-y-1 text-left">
                {m.followUps.map((q, j) => <li key={j}>{q}</li>)}
              </ul>
            )}
            {m.role === "assistant" && i === msgs.length - 1 && i > 0 && (
              <div className="mt-2">
                <Link href="/dashboard/facebook" className="text-xs btn-ghost px-3 py-1 inline-block">Open Facebook workspace →</Link>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="mt-4 flex gap-2">
        <input
          className="input"
          placeholder="Describe what happened…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send(input)}
        />
        <button className="btn-gold px-4" onClick={() => send(input)}>Send</button>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {EXAMPLES.map((ex) => (
          <button key={ex} onClick={() => send(ex)} className="text-xs btn-ghost px-3 py-1">{ex}</button>
        ))}
      </div>
    </div>
  );
}
