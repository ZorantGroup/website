import { useEffect, useState } from "react";
import { addNote, getQuote, markRead, sendReply, STATUSES, updateStatus } from "../../lib/adminApi";
import { Card, EmptyState, ErrorBox, Spinner, StatusBadge } from "./AdminUi";
import { formatDate, formatDateTime, goldButton, inputClass, outlineButton, STATUS_STYLES } from "./adminFormat";

const whatsappHref = (phone = "") => {
  let digits = phone.replace(/\D/g, "");
  if (digits.length === 10) digits = `91${digits}`;
  return `https://wa.me/${digits}`;
};

const ACTIVITY_ICONS = { created: "✦", status: "◆", note: "✎", reply: "↩", update: "•" };

function InfoRow({ label, children }) {
  return (
    <div>
      <dt className="text-xs font-semibold text-slate-400">{label}</dt>
      <dd className="mt-0.5 break-words text-sm font-medium text-[#112B3C]">{children || <span className="text-slate-400">Not provided</span>}</dd>
    </div>
  );
}

function SectionTitle({ children, aside }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-3">
      <h2 className="text-sm font-bold uppercase tracking-[1.5px] text-[#112B3C]">{children}</h2>
      {aside}
    </div>
  );
}

function Composer({ onSend }) {
  const [mode, setMode] = useState("reply");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await onSend(mode, text);
      setText("");
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  };

  const isReply = mode === "reply";

  return (
    <form onSubmit={submit} className="space-y-3 p-5">
      <div role="tablist" className="flex gap-1 rounded-lg bg-slate-100 p-1 text-sm font-semibold">
        {[
          ["reply", "Reply to client"],
          ["note", "Internal note"],
        ].map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={mode === value}
            onClick={() => setMode(value)}
            className={`flex-1 rounded-md px-3 py-1.5 transition ${mode === value ? "bg-white text-[#112B3C] shadow-sm" : "text-slate-500 hover:text-[#112B3C]"}`}
          >
            {label}
          </button>
        ))}
      </div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={4}
        aria-label={isReply ? "Reply to client" : "Internal note"}
        placeholder={isReply ? "Write a message the client will see on their My Quotes page…" : "Only your team can see this note…"}
        className={`${inputClass} resize-y ${isReply ? "" : "bg-amber-50/50"}`}
      />
      <ErrorBox>{error}</ErrorBox>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-slate-400">
          {isReply ? "Visible to the client." : "Not visible to the client."}
        </p>
        <button type="submit" className={goldButton} disabled={busy || !text.trim()}>
          {busy ? "Saving…" : isReply ? "Send reply" : "Add note"}
        </button>
      </div>
    </form>
  );
}

export default function AdminQuoteDetail({ id }) {
  const [quote, setQuote] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState("");
  const [saved, setSaved] = useState("");

  useEffect(() => {
    let cancelled = false;
    getQuote(id)
      .then(async (q) => {
        if (cancelled) return;
        setQuote(q);
        if (!q.read) {
          const updated = await markRead(id);
          if (!cancelled) setQuote(updated);
        }
      })
      .catch((err) => !cancelled && setError(err.message));
    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    if (!saved) return;
    const timer = setTimeout(() => setSaved(""), 2200);
    return () => clearTimeout(timer);
  }, [saved]);

  const run = async (key, action, message) => {
    setSaving(key);
    setError("");
    try {
      setQuote(await action());
      setSaved(message);
    } catch (err) {
      setError(err.message);
    }
    setSaving("");
  };

  if (error && !quote) {
    return (
      <Card>
        <EmptyState icon="?" title="Quote not found" text={error}>
          <a href="/admin/quotes" className={`mt-4 ${outlineButton}`}>← Back to quotes</a>
        </EmptyState>
      </Card>
    );
  }

  if (!quote) return <Spinner label="Loading quote…" />;

  const conversation = [...quote.replies].sort((a, b) => a.at.localeCompare(b.at));
  const activity = [...quote.activity].sort((a, b) => b.at.localeCompare(a.at));

  return (
    <div className="space-y-5">
      {/* HEADER */}
      <div>
        <a href="/admin/quotes" className="text-sm font-semibold text-[#B58A45] hover:underline">← All quotes</a>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="font-heading text-2xl font-bold text-[#112B3C]">{quote.id}</h1>
          <StatusBadge status={quote.status} />
          {quote.sample && <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-500">Sample data</span>}
          <span aria-live="polite" className="text-sm font-semibold text-emerald-600">{saved && `✓ ${saved}`}</span>
        </div>
        <p className="mt-1 text-sm text-slate-500">
          {quote.service} · received {formatDateTime(quote.createdAt)}
        </p>
      </div>

      <ErrorBox>{error}</ErrorBox>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        {/* LEFT COLUMN */}
        <div className="space-y-5">
          <Card>
            <SectionTitle>Request</SectionTitle>
            <dl className="grid gap-4 p-5 sm:grid-cols-3">
              <InfoRow label="Service">{quote.service}</InfoRow>
              <InfoRow label="Budget">{quote.budget}</InfoRow>
              <InfoRow label="Submitted">{formatDate(quote.createdAt)}</InfoRow>
              <div className="sm:col-span-3">
                <dt className="text-xs font-semibold text-slate-400">Project description</dt>
                <dd className="mt-1 whitespace-pre-line rounded-lg bg-[#F8F6F1] p-4 text-sm leading-6 text-slate-700">{quote.description}</dd>
              </div>
            </dl>
          </Card>

          <Card>
            <SectionTitle aside={<span className="text-xs text-slate-400">{conversation.length} {conversation.length === 1 ? "reply" : "replies"}</span>}>
              Conversation
            </SectionTitle>
            {conversation.length > 0 && (
              <ul className="space-y-3 px-5 pt-4">
                {conversation.map((reply, index) => (
                  <li key={index} className="rounded-lg border-l-[3px] border-[#C79B50] bg-[#FBF8F2] px-4 py-3">
                    <p className="text-xs font-semibold text-[#B58A45]">
                      {reply.by} → client · <span className="font-normal text-slate-500">{formatDateTime(reply.at)}</span>
                    </p>
                    <p className="mt-1 whitespace-pre-line text-sm leading-6 text-slate-700">{reply.text}</p>
                  </li>
                ))}
              </ul>
            )}
            {quote.notes.length > 0 && (
              <div className="px-5 pt-4">
                <p className="text-xs font-bold uppercase tracking-[1.5px] text-amber-700">Internal notes</p>
                <ul className="mt-2 space-y-2">
                  {[...quote.notes].sort((a, b) => a.at.localeCompare(b.at)).map((note, index) => (
                    <li key={index} className="rounded-lg border border-amber-200 bg-amber-50/60 px-4 py-2.5">
                      <p className="text-xs font-semibold text-amber-800">
                        {note.by} · <span className="font-normal text-amber-700/70">{formatDateTime(note.at)}</span>
                      </p>
                      <p className="mt-0.5 whitespace-pre-line text-sm text-slate-700">{note.text}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <Composer
              onSend={async (mode, text) => {
                const updated = mode === "reply" ? await sendReply(quote.id, text) : await addNote(quote.id, text);
                setQuote(updated);
                setSaved(mode === "reply" ? "Reply sent" : "Note added");
              }}
            />
          </Card>
        </div>

        {/* RIGHT COLUMN */}
        <div className="space-y-5">
          <Card>
            <SectionTitle>Manage</SectionTitle>
            <div className="space-y-4 p-5">
              <label className="block text-xs font-semibold text-slate-500">
                Status
                <select
                  value={quote.status}
                  disabled={saving === "status"}
                  onChange={(e) => run("status", () => updateStatus(quote.id, e.target.value), "Status updated")}
                  className={`mt-1 ${inputClass}`}
                >
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </label>

              {/* Quick status steps */}
              <div className="flex flex-wrap gap-1.5">
                {STATUSES.filter((s) => s !== quote.status).map((s) => (
                  <button
                    key={s}
                    type="button"
                    disabled={Boolean(saving)}
                    onClick={() => run("status", () => updateStatus(quote.id, s), "Status updated")}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 transition hover:border-[#C79B50] hover:text-[#112B3C] disabled:opacity-50"
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${STATUS_STYLES[s].dot}`} />
                    {s}
                  </button>
                ))}
              </div>

            </div>
          </Card>

          <Card>
            <SectionTitle>Client</SectionTitle>
            <div className="space-y-4 p-5">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#F6D9A6] via-[#C79B50] to-[#7E5A2A] p-[2px]">
                  <span className="flex h-full w-full items-center justify-center rounded-full bg-[#12344A] font-heading text-sm font-bold text-[#F3D19A]">
                    {quote.name.split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase()}
                  </span>
                </span>
                <div className="min-w-0">
                  <p className="truncate font-bold text-[#112B3C]">{quote.name}</p>
                  <p className="truncate text-xs text-slate-500">{quote.company || "Individual"}</p>
                </div>
              </div>
              <dl className="space-y-3">
                <InfoRow label="Email">{quote.email}</InfoRow>
                <InfoRow label="Phone">{quote.phone}</InfoRow>
              </dl>
              <div className="grid grid-cols-3 gap-2">
                <a href={`tel:${quote.phone.replace(/[^\d+]/g, "")}`} className={`${outlineButton} px-2 text-xs`}>Call</a>
                <a href={whatsappHref(quote.phone)} target="_blank" rel="noreferrer" className={`${outlineButton} px-2 text-xs`}>WhatsApp</a>
                <a
                  href={`mailto:${quote.email}?subject=${encodeURIComponent(`Your quote request ${quote.id} – Zorant Technology`)}`}
                  className={`${outlineButton} px-2 text-xs`}
                >
                  Email
                </a>
              </div>
            </div>
          </Card>

          <Card>
            <SectionTitle>Activity</SectionTitle>
            <ol className="relative space-y-4 p-5">
              {activity.map((item, index) => (
                <li key={index} className="relative flex gap-3">
                  {index < activity.length - 1 && <span aria-hidden="true" className="absolute left-[11px] top-6 h-[calc(100%+4px)] w-px bg-slate-200" />}
                  <span aria-hidden="true" className="relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#C79B50]/50 bg-[#FBF8F2] text-[10px] text-[#B58A45]">
                    {ACTIVITY_ICONS[item.type] || "•"}
                  </span>
                  <div className="min-w-0 text-sm">
                    <p className="text-[#112B3C]">{item.text}</p>
                    <p className="text-xs text-slate-400">{item.by} · {formatDateTime(item.at)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </div>
    </div>
  );
}
