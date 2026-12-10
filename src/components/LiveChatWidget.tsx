import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, X, Send } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { startChat, getChatMessages, sendChatMessage } from "@/lib/chat.functions";
import { sendLead } from "@/lib/integrations";

type Msg = { id: string; sender: string; body: string; created_at: string };
type Session = { id: string; token: string; name: string };
const KEY = "metaedge_chat";

export default function LiveChatWidget({ clientName, clientEmail }: { clientName?: string; clientEmail?: string } = {}) {
  const [open, setOpen] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [form, setForm] = useState({ name: clientName ?? "", email: clientEmail ?? "", phone: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const start = useServerFn(startChat);
  const load = useServerFn(getChatMessages);
  const send = useServerFn(sendChatMessage);

  useEffect(() => {
    try { const s = localStorage.getItem(KEY); if (s) setSession(JSON.parse(s)); } catch { /* ignore */ }
  }, []);
  useEffect(() => { setForm((f) => ({ ...f, name: f.name || clientName || "", email: f.email || clientEmail || "" })); }, [clientName, clientEmail]);

  // Poll for replies from the team while the chat is open.
  useEffect(() => {
    if (!session || !open) return;
    let stop = false;
    const tick = () => load({ data: { id: session.id, token: session.token } })
      .then((m) => { if (!stop) setMsgs(m); })
      .catch(() => { localStorage.removeItem(KEY); setSession(null); });
    tick();
    const t = window.setInterval(tick, 4000);
    return () => { stop = true; window.clearInterval(t); };
  }, [session, open, load]);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs.length, open]);

  async function begin(e: React.FormEvent) {
    e.preventDefault(); setError(""); setBusy(true);
    try {
      const s = await start({ data: { ...form, page: window.location.href } });
      const next = { ...s, name: form.name };
      localStorage.setItem(KEY, JSON.stringify(next)); setSession(next);
      sendLead({ ...form, message: "Started a live chat on the website" }, "chat").catch((e) => console.error("Chat lead not sent to CRM", e));
    } catch { setError("Please check your details and try again."); }
    setBusy(false);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!session || !text.trim()) return;
    const body = text.trim(); setText("");
    setMsgs((m) => [...m, { id: `tmp-${Date.now()}`, sender: "visitor", body, created_at: new Date().toISOString() }]);
    try { await send({ data: { id: session.id, token: session.token, body } }); }
    catch { setError("Message not sent. Please try again."); }
  }

  const input = "w-full rounded-xl border border-white/40 bg-white/70 px-3 py-2.5 text-sm outline-hidden backdrop-blur focus:ring-2 focus:ring-primary/40";

  return (
    <div className="fixed bottom-6 right-6 z-[90]">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="mb-4 flex h-[480px] w-[340px] max-w-[calc(100vw-3rem)] flex-col overflow-hidden rounded-3xl border border-white/50 bg-white/80 shadow-2xl backdrop-blur-xl"
          >
            <div className="flex items-center justify-between bg-linear-to-r from-primary to-primary/80 px-5 py-4 text-primary-foreground">
              <div>
                <p className="font-semibold">Chat with MetaEdge Creatives</p>
                <p className="text-xs opacity-80">We usually reply within minutes</p>
              </div>
              <button aria-label="Close chat" onClick={() => setOpen(false)}><X className="h-5 w-5" /></button>
            </div>
            {!session ? (
              <form onSubmit={begin} className="flex flex-1 flex-col gap-3 p-5">
                <p className="text-sm text-muted-foreground">Before we start, please tell us who you are.</p>
                <input required aria-label="Name" placeholder="Your name" className={input} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                <input required type="email" aria-label="Email" placeholder="Email address" className={input} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                <input required type="tel" aria-label="Phone number" placeholder="Phone number" className={input} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                {error && <p className="text-xs text-destructive">{error}</p>}
                <button disabled={busy} className="mt-auto rounded-xl bg-primary py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-60">
                  {busy ? "Starting..." : "Start chat"}
                </button>
              </form>
            ) : (
              <>
                <div className="flex-1 space-y-2 overflow-y-auto p-4">
                  <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-muted px-3 py-2 text-sm">Hi {session.name}! How can we help you today?</div>
                  {msgs.map((m) => (
                    <div key={m.id} className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${m.sender === "visitor" ? "ml-auto rounded-tr-sm bg-primary text-primary-foreground" : "rounded-tl-sm bg-muted"}`}>{m.body}</div>
                  ))}
                  <div ref={endRef} />
                </div>
                {error && <p className="px-4 text-xs text-destructive">{error}</p>}
                <form onSubmit={submit} className="flex gap-2 border-t border-border/50 p-3">
                  <input aria-label="Message" placeholder="Type a message..." className={input} value={text} onChange={(e) => setText(e.target.value)} />
                  <button aria-label="Send" className="rounded-xl bg-primary px-3 text-primary-foreground"><Send className="h-4 w-4" /></button>
                </form>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      <motion.button
        whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.95 }} onClick={() => setOpen((o) => !o)}
        aria-label="Open chat"
        className="ml-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_10px_30px_-5px_hsl(350_78%_42%/0.6)]"
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </motion.button>
    </div>
  );
}
