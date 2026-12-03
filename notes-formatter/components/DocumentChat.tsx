import { useLayoutEffect, useRef, useState, type FormEvent, type RefObject } from "react";
import ChatRobot from "./ChatRobot";
import DocumentDashboard from "./DocumentDashboard";
import { findPassages } from "../lib/passages";
import { postWithRetry, retryDelay } from "../lib/ai-retry";
import { findGuideTopics, guideTopics } from "../lib/app-guide";
import type { WorkMode, WorkResult } from "../lib/document-work";
import { layoutNibAnswer, type AnswerBlock } from "../lib/nib-answer-layout";

type Source = { label: string; excerpt: string };
type Mode = "guide" | "document" | "explain";
type Explanation = { definition: string; example: string; realWorldScenario: string };
const guideSteps = [
  { topic: 0, title: "Upload and preview", text: "Choose a PDF, DOCX or TXT. Compress oversized PDFs first.", icon: "M5 19h14M12 16V4m-5 5 5-5 5 5" },
  { topic: 1, title: "Format and edit", text: "Pick Clean, Study or Revision, then format with AI.", icon: "M5 5h14M5 10h14M5 15h10M5 20h7" },
  { topic: 4, title: "Ask Nib", text: "Ask about your file or get a topic explained with examples.", icon: "M4 5h16v12H9l-5 4V5Zm5 5h6m-6 3h3" },
  { topic: 3, title: "Download your PDF", text: "Choose Pretty or Original design, then compress if needed.", icon: "M5 19h14M12 4v12m-5-5 5 5 5-5" },
  { topic: 5, title: "Save and revisit", text: "Sign in to reopen drafts and available downloads later.", icon: "M6 4h12v16l-6-4-6 4V4Z" },
] as const;
type Turn = { question: string; sources: Source[] } & (
  { mode: "document"; answer?: string; report?: WorkResult["notes"]; dashboard?: WorkResult["dashboard"]; order?: WorkResult["order"] } |
  { mode: "guide"; topics: ReturnType<typeof findGuideTopics>; reply?: string } |
  { mode: "explain"; explanation: Explanation; documentNote?: string }
);

export default function DocumentChat({ text, open, onClose, headingRef, unreadablePages = [], saveHistory }: {
  text?: string;
  unreadablePages?: number[];
  saveHistory?: (blob: Blob, name: string) => Promise<string | undefined>;
  open: boolean;
  onClose: () => void;
  headingRef: RefObject<HTMLHeadingElement | null>;
}) {
  const [question, setQuestion] = useState("");
  const [mode, setMode] = useState<Mode>("guide");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [exportTurn, setExportTurn] = useState<Turn | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [waitSeconds, setWaitSeconds] = useState(0);
  const [pendingQuestion, setPendingQuestion] = useState("");
  const [showSteps, setShowSteps] = useState(true);
  const [work, setWork] = useState<WorkMode | null>(null);
  const historyRef = useRef<HTMLDivElement>(null);
  const visibleTurns = turns.filter((turn) => turn.mode === mode);

  function switchMode(next: Mode) {
    if (next === mode) return;
    setMode(next);
    setQuestion("");
    setError("");
  }

  useLayoutEffect(() => {
    if (open && historyRef.current) historyRef.current.scrollTop = 0;
  }, [open, mode, pendingQuestion, turns]);

  function showGuide(current: string) {
    setShowSteps(false);
    const phrase = current.trim().toLowerCase().replace(/[.!?,]+$/u, "").trim();
    const reply = /^(thanks(?: a lot)?|thank you(?: so much)?|thx|ty)$/u.test(phrase) ? "You're welcome! 😊"
      : /^(?:(?:bohat|bohot|bahut) )?(?:shukriya|shukria|shukriaa|شکریہ)$/u.test(phrase) ? "Khushi hui madad karke! 😊"
      : /^(hi|hey|hello)$/u.test(phrase) ? "Hi! What would you like help with in NotionPK?"
      : /^(salaam|salam|assalam alaikum|assalam o alaikum|السلام علیکم)$/u.test(phrase) ? "Wa alaikum assalam! NotionPK mein kis cheez ki help chahiye?"
      : undefined;
    setTurns((previous) => [...previous, { question: current, topics: reply ? [] : findGuideTopics(current), reply, sources: [], mode: "guide" }]);
    setQuestion("");
    setError("");
  }

  async function ask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const requested = question.trim();
    const command = requested.toLowerCase().replace(/[.!?]+$/g, "").trim();
    if (mode !== "guide" && /^(?:please )?(?:(?:download|export|save)(?: (?:this|the|last|previous|answer|report|pack))*(?: as| to)?(?: a)? pdf(?: please)?|(?:make|give me)(?: a)? pdf(?: of (?:this|the last) (?:answer|report))?|(?:is(?:ka| ka| jawab ka) )?pdf (?:bana|de|download kara|export kar)(?: do)?|pdf)$/iu.test(command)) {
      const latest = visibleTurns.at(-1);
      if (!latest) { setError("Ask a question first to create an answer PDF."); return; }
      setExportTurn(latest);
      setQuestion("");
      setError("");
      return;
    }
    const task = mode !== "document" ? undefined :
      /\bkpis?\b|\bdashboard\b|ڈیش بورڈ/iu.test(requested) ? "kpi" :
      /\b(?:purchase|buy|order|receipt|quotation|checkout|khareed\w*|kharid\w*)\b|رسید|خرید/iu.test(requested) ||
      (/\d\s*(?:l|ml|lit(?:er|re|ter)s?|millilit(?:er|re)s?)\b/iu.test(requested) &&
       /\b(?:price|cost|total|kitn[aeiy]|qeemat|keemat|rate|estimate|chahiye)\b|قیمت|کتنے/iu.test(requested)) ? "order" :
      /\bstudy pack\b|\bexam prep(?:aration)?\b|\bexam (?:ki )?tayyari\b|امتحان کی تیاری/iu.test(requested) ? "study" :
      /\bcalculate\b|\badd up\b|\bsum (?:up|the|all)\b|\btotal (?:nikaal\w*|nikal\w*|karo)\b|جمع (?:کرو|کریں)/iu.test(requested) ? "calculate" : undefined;
    await run(task);
  }

  async function run(task?: WorkMode) {
    const current = question.trim();
    if (!current || busy) return;
    if (mode === "guide") { showGuide(current); return; }
    if (!text) return;
    if ((task === "calculate" || task === "order" || task === "kpi") && unreadablePages.length) {
      setError(`Some pages have no readable text (${unreadablePages.join(", ")}). Use a text-based copy before calculating a document total.`);
      return;
    }
    setError("");
    const previousTurn = visibleTurns.at(-1);
    const previousQuestion = previousTurn?.question;
    const matches = findPassages(text, current);
    const sources = matches.length ? matches : mode === "document"
      ? previousTurn?.sources.length ? previousTurn.sources : findPassages(text, current, true)
      : previousQuestion ? findPassages(text, previousQuestion) : [];
    setBusy(true);
    setWork(task ?? null);
    setPendingQuestion(current);
    try {
      const response = await postWithRetry(task ? "/api/document-work" : "/api/ask",
        task ? { question: current, text, mode: task } : { question: current, sources, mode, previousQuestion },
        AbortSignal.timeout(260000), setWaitSeconds);
      if (response.status === 429 && !response.headers.has("X-NeatNotes-AI-Limit")) {
        throw new Error(`Gemini's usage limit is active. Try again in about ${retryDelay(response)} seconds.`);
      }
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not answer.");
      if (task) {
        if (!data.notes && typeof data.clarification !== "string") throw new Error("Could not load the document task.");
        if (task === "study" && data.notes && unreadablePages.length) data.notes.sections.unshift({
          heading: "Document coverage", paragraphs: [`No selectable text on pages ${unreadablePages.join(", ")}. This pack covers the readable pages only.`], bullets: [],
        });
        const result: Turn = { question: current, mode: "document", answer: data.clarification,
          report: data.notes, dashboard: data.dashboard, order: data.order, sources: data.sources ?? [] };
        setTurns((previous) => [...previous, result]);
        if (data.notes && /\b(?:pdf|download|export)\b/iu.test(current)) setExportTurn(result);
      } else if (mode === "explain") {
        const explanation = data.explanation;
        if (!explanation || ![explanation.definition, explanation.example, explanation.realWorldScenario].every((value) => typeof value === "string" && value.trim())) {
          throw new Error("Could not load the explanation.");
        }
        setTurns((previous) => [...previous, { question: current, explanation, sources, mode, documentNote: data.documentNote }]);
      } else {
        if (typeof data.answer !== "string") throw new Error("Could not load the answer.");
        setTurns((previous) => [...previous, { question: current, answer: data.answer, sources, mode }]);
      }
      setQuestion("");
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not answer.");
    } finally {
      setPendingQuestion("");
      setWaitSeconds(0);
      setWork(null);
      setBusy(false);
    }
  }

  async function downloadReport(report: WorkResult["notes"], filename: string, answerBlocks?: AnswerBlock[]) {
    try {
      const { makeNotePdf } = await import("../lib/note-pdf");
      const blob = await makeNotePdf(report, true, true, answerBlocks);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 30_000);
      const historyMessage = await saveHistory?.(blob, filename);
      if (historyMessage) setError(historyMessage);
    } catch {
      setError("Could not create the report PDF. Please try again.");
    }
  }

  function downloadTurn(turn: Turn) {
    if (turn.mode === "document" && turn.report) {
      const filename = turn.dashboard ? "NotionPK-kpi-report.pdf" : turn.report.title === "Order estimate" ? "NotionPK-order-estimate.pdf"
        : turn.report.title === "Calculation report" ? "NotionPK-calculation.pdf" : "NotionPK-study-pack.pdf";
      if (turn.order?.length) {
        const customer = turn.report.sections.find((section) => section.heading === "Customer");
        const table: AnswerBlock = { kind: "table", headers: ["Item", "Quantity", "Calculation", "Amount"],
          rows: turn.order.map((line) => [line.item, line.quantity, line.breakdown, line.amount]) };
        const content: AnswerBlock[] = customer ? [{ kind: "paragraph", text: `Customer: ${customer.paragraphs[0]}` }, table] : [table];
        void downloadReport({ ...turn.report, sections: turn.report.sections.filter((section) => !["Order details", "Customer"].includes(section.heading)) }, filename, content);
      } else void downloadReport(turn.report, filename);
    } else if (turn.mode === "document" && turn.answer) {
      void downloadReport({ title: "Nib's answer", sections: [] }, "NotionPK-answer.pdf", layoutNibAnswer(turn.answer));
    } else if (turn.mode === "explain") {
      const { definition, example, realWorldScenario } = turn.explanation;
      const answer = `## Definition\n${definition}\n## Example\n${example}\n## Real-world scenario\n${realWorldScenario}`;
      void downloadReport({ title: "Topic explanation", sections: [] }, "NotionPK-explanation.pdf", layoutNibAnswer(answer));
    }
  }

  return (
    <section className="document-chat" id="document-chat" hidden={!open} aria-labelledby="document-chat-heading"
      onKeyDown={(event) => { if (event.key === "Escape") onClose(); }}>
      <header className="chat-header">
        <h2 id="document-chat-heading" ref={headingRef} tabIndex={-1}><ChatRobot /> Nib, your NotionPK guide</h2>
        <button className="remove-button" type="button" onClick={onClose} aria-label="Close document chat">×</button>
      </header>
      <div className="chat-modes" role="group" aria-label="Answer mode">
        <button type="button" aria-pressed={mode === "guide"} disabled={busy} onClick={() => switchMode("guide")}>App guide</button>
        <button type="button" aria-pressed={mode === "document"} disabled={busy || !text} onClick={() => switchMode("document")}>Work with document</button>
        <button type="button" aria-pressed={mode === "explain"} disabled={busy || !text} onClick={() => switchMode("explain")}>Explain this topic</button>
      </div>
      <div className="chat-turns" ref={historyRef} aria-live="polite" tabIndex={0} aria-label="Document chat messages">
        {mode === "guide" && showSteps && (
          <div className="guide-welcome">
            <h3>How to use NotionPK</h3>
            <ol className="guide-steps">{guideSteps.map(({ topic, title, text, icon }, index) => (
              <li key={title}><button type="button" onClick={() => showGuide(guideTopics[topic].title)}>
                <span className="guide-step-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
                  strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={icon} /></svg></span>
                <span><strong>{index + 1}. {title}</strong><span className="guide-step-text">{text}</span></span>
                <span className="guide-step-arrow" aria-hidden="true">›</span>
              </button></li>
            ))}</ol>
          </div>
        )}
        {mode === "guide" && !showSteps && <button type="button" className="note-secondary guide-back" onClick={() => {
          setShowSteps(true);
          historyRef.current?.scrollTo(0, 0);
        }}>View guide steps</button>}
        {mode !== "guide" && !pendingQuestion && visibleTurns.length === 0 &&
          <p className="chat-empty">{mode === "explain" ? "Enter a topic to get a definition and examples." :
            'Ask about the document or type a request like “Make a KPI dashboard for invoice amounts” or “Make a study pack.”'}</p>}
        {pendingQuestion && (
          <div className="chat-turn">
            <p className="chat-question">{pendingQuestion}</p>
            <p className="chat-thinking">{waitSeconds ? `Retrying in ${waitSeconds}s` : work === "order" ? "Checking catalog prices and pack sizes…" : work === "calculate" ? "Checking amounts and their sources…" : work === "study"
              ? "Building revision notes and checking source quotes…" : mode === "explain" ? "Preparing an explanation…" : "Reading your notes…"}</p>
          </div>
        )}
        {visibleTurns.toReversed().map((turn, index) => (
          <div className="chat-turn" key={`${mode}-${visibleTurns.length - 1 - index}`}>
            <p className="chat-question" dir="auto">{turn.question}</p>
            {turn.mode === "explain" ? (
              <div className="chat-explanation">
                <section><h3 className="chat-answer-label">Definition</h3><p className="chat-answer">{turn.explanation.definition}</p></section>
                <section><h3 className="chat-answer-label">Example</h3><p className="chat-answer">{turn.explanation.example}</p></section>
                <section><h3 className="chat-answer-label">Real-world scenario</h3><p className="chat-answer">{turn.explanation.realWorldScenario}</p></section>
                {turn.documentNote && <section><h3 className="chat-answer-label">In your document</h3><p className="chat-answer">{turn.documentNote}</p></section>}
              </div>
            ) : turn.mode === "guide" ? (
              turn.reply ? <p className="chat-answer">{turn.reply}</p> : turn.topics.length ? <div className="chat-explanation">
                {turn.topics.map(({ title, intro, steps }) => <section key={title}>
                  <h3 className="chat-answer-label">{title}</h3><p>{intro}</p><ul>{steps.map((step) => <li key={step}>{step}</li>)}</ul>
                </section>)}
              </div> : <p className="chat-answer">I can help with NotionPK uploads, styles, editing, compression, downloads, drafts and document chat. Try a question about one of those.</p>
            ) : turn.report ? <div className="chat-explanation document-work-result" data-order={turn.report.title === "Order estimate"} dir="auto">
              <h3>{turn.report.title}</h3>
              {turn.dashboard && <DocumentDashboard dashboard={turn.dashboard} sources={turn.sources} />}
              {turn.order?.map((line) => <section className="order-line" key={line.item}>
                <h4>{line.item}<strong>{line.amount}</strong></h4>
                <p>{line.quantity} · Catalog price {line.catalogPrice} [{line.citation}]</p>
                <p>{line.breakdown}</p>
              </section>)}
              {!turn.dashboard && turn.report.sections.filter((section) => !turn.order?.length || section.heading !== "Order details").map((section, i) => <section key={i}>
                <h4 className="chat-answer-label">{section.heading}</h4>
                {section.paragraphs.map((paragraph, j) => <p key={j}>{paragraph}</p>)}
                {section.bullets.length > 0 && <ul>{section.bullets.map((bullet, j) => <li key={j}>{bullet}</li>)}</ul>}
              </section>)}
            </div> : <p className="chat-answer" dir="auto">{turn.answer}</p>}
            {exportTurn === turn && <button className="note-secondary" type="button" onClick={() => downloadTurn(turn)}>Download PDF</button>}
            {(turn.mode === "document" || (turn.mode === "explain" && turn.documentNote) ? turn.sources : []).map((source, i) => (
              <details key={i}><summary>[{i + 1}] {source.label.replace(/^\[|\]$/g, "")}</summary><p>{source.excerpt}</p></details>
            ))}
          </div>
        ))}
      </div>
      <form onSubmit={ask} className="chat-form">
        <input aria-label={mode === "guide" ? "Question about NotionPK" : mode === "explain" ? "Topic to explain" : "Question about your document"} placeholder={mode === "guide" ? "Ask how NotionPK works…" : mode === "explain" ? "Type a topic, e.g. array" : "Type a question…"} maxLength={500}
          value={question} onChange={(event) => setQuestion(event.target.value)} disabled={busy} />
        <button className="primary rounded-lg px-4 py-2" disabled={busy || !question.trim()}>{busy ? "Asking…" : "Ask"}</button>
      </form>
      <p className="preview-action-note" role="status">{error || (waitSeconds
        ? `Gemini rate limit · retrying in ${waitSeconds}s`
        : mode === "guide" ? "App guide questions stay on this page." : mode === "document"
          ? "Document tools send extracted text to Gemini." : "Your question and matching excerpts are sent to Gemini.")}</p>
    </section>
  );
}
