"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { emails as allEmails, snippets, workflows, SPLIT_INBOXES, formatDate, type Email, type Label } from "@/lib/mockData";
import { Star, Archive, Trash2, Reply, Forward, MoreHorizontal, Search, Edit, Zap, ChevronRight, X, Send, Check } from "lucide-react";

type View = "inbox" | "starred" | "sent" | "workflows" | "snippets";

export default function InboxClient() {
  const [emailList, setEmailList] = useState(allEmails);
  const [activeView, setActiveView] = useState<View>("inbox");
  const [activeLabel, setActiveLabel] = useState<Label | null>(null);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [openEmail, setOpenEmail] = useState<Email | null>(null);
  const [composing, setComposing] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [replyText, setReplyText] = useState("");
  const [replying, setReplying] = useState(false);
  const [snippetOpen, setSnippetOpen] = useState(false);
  const [snippetQuery, setSnippetQuery] = useState("");
  const [notification, setNotification] = useState<string | null>(null);
  const replyRef = useRef<HTMLTextAreaElement>(null);
  const composeBodyRef = useRef<HTMLTextAreaElement>(null);
  const [composeTo, setComposeTo] = useState("");
  const [composeSubject, setComposeSubject] = useState("");
  const [composeBody, setComposeBody] = useState("");

  const notify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 2500);
  };

  const filteredEmails = emailList.filter((e) => {
    if (searchQuery) return e.subject.toLowerCase().includes(searchQuery.toLowerCase()) || e.from.name.toLowerCase().includes(searchQuery.toLowerCase());
    if (activeView === "starred") return e.starred;
    if (activeView === "sent") return false;
    if (activeLabel) return e.labels.includes(activeLabel);
    return true;
  });

  const currentEmail = filteredEmails[selectedIdx] || null;

  const markRead = useCallback((id: string) => {
    setEmailList((prev) => prev.map((e) => e.id === id ? { ...e, read: true } : e));
  }, []);

  const archive = useCallback((id: string) => {
    setEmailList((prev) => prev.filter((e) => e.id !== id));
    setOpenEmail(null);
    notify("Archived");
  }, []);

  const toggleStar = useCallback((id: string) => {
    setEmailList((prev) => prev.map((e) => e.id === id ? { ...e, starred: !e.starred } : e));
  }, []);

  const openEmailFn = useCallback((email: Email) => {
    setOpenEmail(email);
    markRead(email.id);
    setReplying(false);
    setReplyText("");
  }, [markRead]);

  const sendReply = useCallback(() => {
    if (!replyText.trim() || !openEmail) return;
    setEmailList((prev) => prev.map((e) => e.id === openEmail.id ? { ...e, replied: true, read: true } : e));
    setReplying(false);
    setReplyText("");
    notify("Reply sent ✓");
  }, [replyText, openEmail]);

  const insertSnippet = useCallback((body: string) => {
    if (replying) {
      setReplyText(body);
      setSnippetOpen(false);
      setTimeout(() => replyRef.current?.focus(), 50);
    } else {
      setComposeBody(body);
      setSnippetOpen(false);
      setTimeout(() => composeBodyRef.current?.focus(), 50);
    }
  }, [replying]);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      const isTyping = tag === "TEXTAREA" || tag === "INPUT";

      // Always-on shortcuts
      if ((e.metaKey || e.ctrlKey) && e.key === "k") { e.preventDefault(); setCmdOpen((v) => !v); return; }
      if (e.key === "Escape") { setCmdOpen(false); setComposing(false); setReplying(false); setSnippetOpen(false); setOpenEmail(null); return; }

      if (isTyping) {
        // In textarea: / opens snippet picker
        if (e.key === "/" && replyText === "" && !snippetOpen) { e.preventDefault(); setSnippetOpen(true); setSnippetQuery(""); }
        if ((e.metaKey || e.ctrlKey) && e.key === "Enter") { replying ? sendReply() : null; }
        return;
      }

      switch (e.key) {
        case "j": setSelectedIdx((i) => Math.min(i + 1, filteredEmails.length - 1)); break;
        case "k": setSelectedIdx((i) => Math.max(i - 1, 0)); break;
        case "Enter": if (currentEmail) openEmailFn(currentEmail); break;
        case "e": if (currentEmail) archive(currentEmail.id); break;
        case "s": if (currentEmail) toggleStar(currentEmail.id); break;
        case "r": if (openEmail) { setReplying(true); setTimeout(() => replyRef.current?.focus(), 50); } break;
        case "c": setComposing(true); break;
        case "/": e.preventDefault(); document.getElementById("search-input")?.focus(); break;
        case "?": notify("j/k: navigate · Enter: open · r: reply · e: archive · s: star · c: compose · ⌘K: command palette"); break;
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [filteredEmails, selectedIdx, currentEmail, openEmail, replying, replyText, snippetOpen, sendReply, openEmailFn, archive, toggleStar]);

  const unreadCount = (label?: Label) =>
    emailList.filter((e) => !e.read && (label ? e.labels.includes(label) : true)).length;

  return (
    <div className="flex h-screen bg-[#1a1a1a] text-[#e8e8e8] overflow-hidden">
      {/* Sidebar */}
      <aside className="w-52 flex-shrink-0 flex flex-col border-r border-white/5 bg-[#161616]">
        <div className="px-4 py-4 border-b border-white/5">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold">A</div>
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">Andrew</p>
              <p className="text-xs text-white/30 truncate">sunandrewd@gmail.com</p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto py-2">
          <NavItem label="Inbox" active={activeView === "inbox" && !activeLabel} onClick={() => { setActiveView("inbox"); setActiveLabel(null); setSelectedIdx(0); }} count={unreadCount()} />
          <NavItem label="Starred" active={activeView === "starred"} onClick={() => { setActiveView("starred"); setActiveLabel(null); setSelectedIdx(0); }} icon={<Star size={13} />} />

          <div className="px-3 pt-4 pb-1">
            <p className="text-xs uppercase tracking-widest text-white/20 font-semibold">Split Inboxes</p>
          </div>
          {SPLIT_INBOXES.map((s) => (
            <NavItem
              key={s.label}
              label={s.display}
              active={activeLabel === s.label}
              onClick={() => { setActiveLabel(s.label); setActiveView("inbox"); setSelectedIdx(0); }}
              count={unreadCount(s.label)}
              colorClass={s.color}
            />
          ))}

          <div className="px-3 pt-4 pb-1">
            <p className="text-xs uppercase tracking-widest text-white/20 font-semibold">Tools</p>
          </div>
          <NavItem label="Workflows" active={activeView === "workflows"} onClick={() => setActiveView("workflows")} icon={<Zap size={13} />} />
          <NavItem label="Snippets" active={activeView === "snippets"} onClick={() => setActiveView("snippets")} icon={<Edit size={13} />} />
        </div>

        <div className="p-3 border-t border-white/5">
          <button onClick={() => setComposing(true)} className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium py-2 rounded-lg transition-colors flex items-center justify-center gap-2">
            <Edit size={14} /> Compose <span className="text-white/40 text-xs ml-auto">C</span>
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex overflow-hidden">
        {activeView === "workflows" ? (
          <WorkflowsView />
        ) : activeView === "snippets" ? (
          <SnippetsView snippets={snippets} />
        ) : (
          <>
            {/* Email List */}
            <div className="w-80 flex-shrink-0 flex flex-col border-r border-white/5">
              {/* Search */}
              <div className="p-3 border-b border-white/5">
                <div className="flex items-center gap-2 bg-white/5 rounded-lg px-3 py-2">
                  <Search size={13} className="text-white/30" />
                  <input id="search-input" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search…" className="bg-transparent text-sm outline-none flex-1 placeholder:text-white/20" />
                  <span className="text-white/20 text-xs">/</span>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto">
                {filteredEmails.length === 0 && (
                  <div className="p-8 text-center text-white/30 text-sm">No emails</div>
                )}
                {filteredEmails.map((email, idx) => (
                  <button key={email.id} onClick={() => { setSelectedIdx(idx); openEmailFn(email); }}
                    className={`w-full text-left px-4 py-3 border-b border-white/5 transition-colors ${idx === selectedIdx ? "bg-white/8" : "hover:bg-white/4"} ${!email.read ? "border-l-2 border-l-indigo-500" : "border-l-2 border-l-transparent"}`}>
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <span className={`text-sm truncate ${!email.read ? "font-semibold text-white" : "text-white/70"}`}>{email.from.name}</span>
                      <span className="text-xs text-white/30 flex-shrink-0">{formatDate(email.date)}</span>
                    </div>
                    <div className={`text-sm truncate mb-0.5 ${!email.read ? "text-white/90" : "text-white/50"}`}>{email.subject}</div>
                    <div className="text-xs text-white/30 truncate">{email.preview}</div>
                    <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                      {email.labels.map((l) => <LabelChip key={l} label={l} />)}
                      {email.starred && <Star size={10} className="text-yellow-400 fill-yellow-400" />}
                      {email.replied && <Check size={10} className="text-green-400" />}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Email Detail */}
            <div className="flex-1 flex flex-col overflow-hidden">
              {openEmail ? (
                <>
                  <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
                    <div className="flex items-center gap-3">
                      <button onClick={() => setOpenEmail(null)} className="text-white/30 hover:text-white/70 transition-colors"><X size={16} /></button>
                      <h2 className="font-semibold">{openEmail.subject}</h2>
                    </div>
                    <div className="flex items-center gap-2">
                      <ActionBtn icon={<Star size={14} className={openEmail.starred ? "text-yellow-400 fill-yellow-400" : ""} />} onClick={() => toggleStar(openEmail.id)} title="Star (S)" />
                      <ActionBtn icon={<Archive size={14} />} onClick={() => archive(openEmail.id)} title="Archive (E)" />
                      <ActionBtn icon={<Trash2 size={14} />} onClick={() => archive(openEmail.id)} title="Delete" />
                      <ActionBtn icon={<Forward size={14} />} onClick={() => {}} title="Forward" />
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto px-6 py-5">
                    <div className="mb-6">
                      <div className="flex items-start justify-between mb-1">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-indigo-600/30 flex items-center justify-center text-sm font-bold text-indigo-300">
                            {openEmail.from.name[0]}
                          </div>
                          <div>
                            <p className="font-semibold text-sm">{openEmail.from.name}</p>
                            <p className="text-xs text-white/30">{openEmail.from.email}</p>
                          </div>
                        </div>
                        <span className="text-xs text-white/30">{formatDate(openEmail.date)}</span>
                      </div>
                    </div>
                    <div className="text-sm text-white/80 leading-relaxed whitespace-pre-wrap">{openEmail.body}</div>
                  </div>

                  {/* Reply area */}
                  <div className="px-6 pb-5">
                    {!replying ? (
                      <button onClick={() => { setReplying(true); setTimeout(() => replyRef.current?.focus(), 50); }}
                        className="flex items-center gap-2 text-sm text-white/40 hover:text-white/70 border border-white/10 rounded-xl px-4 py-3 w-full transition-colors hover:border-white/20">
                        <Reply size={14} />
                        <span>Reply to {openEmail.from.name}…</span>
                        <span className="ml-auto text-xs text-white/20">R</span>
                      </button>
                    ) : (
                      <div className="border border-white/10 rounded-xl overflow-hidden">
                        <div className="flex items-center gap-2 px-4 py-2 border-b border-white/5 bg-white/3">
                          <span className="text-xs text-white/30">To: {openEmail.from.email}</span>
                          <button onClick={() => { setSnippetOpen(true); setSnippetQuery(""); }} className="ml-auto text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
                            <Edit size={11} /> Snippets <span className="text-white/20">/</span>
                          </button>
                        </div>
                        <textarea ref={replyRef} value={replyText} onChange={(e) => setReplyText(e.target.value)}
                          placeholder="Write a reply… (type / for snippets)" rows={4}
                          className="w-full bg-transparent px-4 py-3 text-sm outline-none resize-none placeholder:text-white/20" />
                        <div className="flex items-center justify-between px-4 py-2 border-t border-white/5 bg-white/3">
                          <button onClick={() => setReplying(false)} className="text-xs text-white/30 hover:text-white/60">Cancel</button>
                          <button onClick={sendReply} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium px-4 py-1.5 rounded-lg transition-colors">
                            <Send size={12} /> Send <span className="text-white/50 ml-1">⌘↵</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-white/20 gap-3">
                  <div className="text-5xl">✉️</div>
                  <p className="text-sm">Select an email to read</p>
                  <p className="text-xs">j/k to navigate · Enter to open · ? for all shortcuts</p>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Command Palette */}
      {cmdOpen && (
        <div className="fixed inset-0 bg-black/60 flex items-start justify-center pt-32 z-50" onClick={() => setCmdOpen(false)}>
          <div className="bg-[#222] border border-white/10 rounded-2xl w-[520px] overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 px-4 py-3 border-b border-white/10">
              <Search size={16} className="text-white/40" />
              <input autoFocus placeholder="Search commands…" className="bg-transparent flex-1 outline-none text-sm placeholder:text-white/30" />
            </div>
            <div className="p-2">
              {[
                { label: "Compose new email", kbd: "C", onClick: () => { setComposing(true); setCmdOpen(false); } },
                { label: "Archive selected", kbd: "E", onClick: () => { if (currentEmail) archive(currentEmail.id); setCmdOpen(false); } },
                { label: "Reply to selected", kbd: "R", onClick: () => { if (openEmail) { setReplying(true); setCmdOpen(false); } } },
                { label: "Go to Workflows", kbd: "", onClick: () => { setActiveView("workflows"); setCmdOpen(false); } },
                { label: "Go to Snippets", kbd: "", onClick: () => { setActiveView("snippets"); setCmdOpen(false); } },
                { label: "Show keyboard shortcuts", kbd: "?", onClick: () => { notify("j/k: navigate · Enter: open · r: reply · e: archive · s: star · c: compose"); setCmdOpen(false); } },
              ].map((cmd, i) => (
                <button key={i} onClick={cmd.onClick} className="w-full text-left flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-white/8 text-sm transition-colors">
                  <span>{cmd.label}</span>
                  {cmd.kbd && <span className="shortcut-badge">{cmd.kbd}</span>}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Compose Modal */}
      {composing && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={() => setComposing(false)}>
          <div className="bg-[#222] border border-white/10 rounded-2xl w-[580px] overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
              <h3 className="font-semibold text-sm">New Message</h3>
              <div className="flex items-center gap-2">
                <button onClick={() => { setSnippetOpen(true); setSnippetQuery(""); }} className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
                  <Edit size={11} /> Snippets
                </button>
                <button onClick={() => setComposing(false)} className="text-white/30 hover:text-white/70"><X size={16} /></button>
              </div>
            </div>
            <div className="p-5 space-y-3">
              <input value={composeTo} onChange={(e) => setComposeTo(e.target.value)} placeholder="To" className="w-full bg-white/5 rounded-lg px-3 py-2 text-sm outline-none placeholder:text-white/30 border border-white/5 focus:border-indigo-500/50" />
              <input value={composeSubject} onChange={(e) => setComposeSubject(e.target.value)} placeholder="Subject" className="w-full bg-white/5 rounded-lg px-3 py-2 text-sm outline-none placeholder:text-white/30 border border-white/5 focus:border-indigo-500/50" />
              <textarea ref={composeBodyRef} value={composeBody} onChange={(e) => setComposeBody(e.target.value)} placeholder="Write your message… (type / for snippets)" rows={8}
                className="w-full bg-white/5 rounded-lg px-3 py-2 text-sm outline-none resize-none placeholder:text-white/30 border border-white/5 focus:border-indigo-500/50" />
            </div>
            <div className="flex items-center justify-between px-5 pb-4">
              <button className="text-xs text-white/30 hover:text-white/60">Discard</button>
              <button onClick={() => { setComposing(false); notify("Email sent ✓"); }} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-5 py-2 rounded-lg transition-colors">
                <Send size={13} /> Send <span className="text-white/50 text-xs ml-1">⌘↵</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Snippet Picker */}
      {snippetOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[60]" onClick={() => setSnippetOpen(false)}>
          <div className="bg-[#222] border border-white/10 rounded-xl w-96 overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-2 px-4 py-3 border-b border-white/10">
              <Edit size={14} className="text-white/30" />
              <input autoFocus value={snippetQuery} onChange={(e) => setSnippetQuery(e.target.value)} placeholder="Search snippets…" className="bg-transparent flex-1 outline-none text-sm placeholder:text-white/30" />
            </div>
            <div className="p-2 max-h-64 overflow-y-auto">
              {snippets.filter((s) => s.name.toLowerCase().includes(snippetQuery.toLowerCase()) || s.shortcut.includes(snippetQuery)).map((s) => (
                <button key={s.id} onClick={() => insertSnippet(s.body)} className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-white/8 transition-colors">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-sm font-medium">{s.name}</span>
                    <span className="text-xs text-indigo-400 font-mono">{s.shortcut}</span>
                  </div>
                  <p className="text-xs text-white/30 truncate">{s.body}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Notification toast */}
      {notification && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-[#333] border border-white/10 text-sm px-5 py-2.5 rounded-full shadow-xl z-[70] text-white/80">
          {notification}
        </div>
      )}
    </div>
  );
}

function NavItem({ label, active, onClick, count, icon, colorClass }: { label: string; active: boolean; onClick: () => void; count?: number; icon?: React.ReactNode; colorClass?: string; }) {
  return (
    <button onClick={onClick} className={`w-full flex items-center justify-between px-3 py-2 text-sm rounded-lg mx-1 transition-colors ${active ? "bg-white/10 text-white" : "text-white/50 hover:text-white/80 hover:bg-white/5"}`}>
      <div className="flex items-center gap-2">
        {icon && <span className="text-white/40">{icon}</span>}
        <span className={colorClass}>{label}</span>
      </div>
      {count && count > 0 ? <span className="text-xs bg-indigo-600/80 text-white px-1.5 py-0.5 rounded-full">{count}</span> : null}
    </button>
  );
}

function ActionBtn({ icon, onClick, title }: { icon: React.ReactNode; onClick: () => void; title: string }) {
  return (
    <button onClick={onClick} title={title} className="p-2 rounded-lg text-white/40 hover:text-white/80 hover:bg-white/8 transition-colors">
      {icon}
    </button>
  );
}

function LabelChip({ label }: { label: Label }) {
  const colors: Record<Label, string> = {
    hiring: "bg-blue-500/15 text-blue-400",
    important: "bg-yellow-500/15 text-yellow-400",
    newsletter: "bg-gray-500/15 text-gray-400",
    investor: "bg-green-500/15 text-green-400",
    customer: "bg-purple-500/15 text-purple-400",
    team: "bg-orange-500/15 text-orange-400",
  };
  return <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${colors[label]}`}>{label}</span>;
}

function WorkflowsView() {
  return (
    <div className="flex-1 p-8 overflow-y-auto">
      <div className="max-w-2xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold">Workflows</h1>
            <p className="text-white/40 text-sm mt-1">Automate actions based on email patterns</p>
          </div>
          <button className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm px-4 py-2 rounded-lg transition-colors flex items-center gap-2">
            <Zap size={14} /> New Workflow
          </button>
        </div>

        <div className="space-y-3">
          {workflows.map((w) => (
            <div key={w.id} className="bg-white/4 border border-white/8 rounded-xl p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-sm">{w.name}</h3>
                    <LabelChip label={w.inbox} />
                  </div>
                  <p className="text-xs text-white/40">{w.matchCount} emails matched</p>
                </div>
                <div className="flex items-center gap-3">
                  <ToggleSwitch enabled={w.enabled} />
                  <button className="text-white/30 hover:text-white/60"><MoreHorizontal size={16} /></button>
                </div>
              </div>
              <div className="space-y-2">
                <WorkflowStep icon="⚡" label="When" value={w.trigger} />
                <div className="flex items-center gap-2 pl-4"><ChevronRight size={12} className="text-white/20" /></div>
                <WorkflowStep icon="✉️" label="Then" value={w.action} />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 p-5 bg-indigo-600/10 border border-indigo-500/20 rounded-xl">
          <div className="flex items-start gap-3">
            <Zap size={18} className="text-indigo-400 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-indigo-300 mb-1">AI Pattern Detection</p>
              <p className="text-xs text-white/50 leading-relaxed">MailFlow is analyzing your labeled emails and will suggest new workflow triggers based on patterns it detects. 3 new patterns found in your Hiring inbox.</p>
              <button className="mt-2 text-xs text-indigo-400 hover:text-indigo-300">View suggestions →</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function WorkflowStep({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 bg-white/4 rounded-lg px-3 py-2">
      <span className="text-sm">{icon}</span>
      <span className="text-xs text-white/30 w-8">{label}</span>
      <span className="text-xs text-white/70">{value}</span>
    </div>
  );
}

function ToggleSwitch({ enabled }: { enabled: boolean }) {
  return (
    <div className={`w-9 h-5 rounded-full relative cursor-pointer transition-colors ${enabled ? "bg-indigo-600" : "bg-white/10"}`}>
      <div className={`w-4 h-4 bg-white rounded-full absolute top-0.5 transition-transform shadow ${enabled ? "translate-x-4" : "translate-x-0.5"}`} />
    </div>
  );
}

function SnippetsView({ snippets }: { snippets: typeof import("@/lib/mockData").snippets }) {
  return (
    <div className="flex-1 p-8 overflow-y-auto">
      <div className="max-w-2xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold">Snippets</h1>
            <p className="text-white/40 text-sm mt-1">Reusable email templates. Type / in any reply to insert.</p>
          </div>
          <button className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm px-4 py-2 rounded-lg transition-colors flex items-center gap-2">
            <Edit size={14} /> New Snippet
          </button>
        </div>
        <div className="space-y-3">
          {snippets.map((s) => (
            <div key={s.id} className="bg-white/4 border border-white/8 rounded-xl p-5">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-sm">{s.name}</h3>
                <span className="text-xs font-mono text-indigo-400 bg-indigo-500/10 px-2 py-1 rounded">{s.shortcut}</span>
              </div>
              <p className="text-xs text-white/50 leading-relaxed whitespace-pre-wrap">{s.body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
