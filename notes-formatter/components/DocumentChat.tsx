import { useLayoutEffect, useRef, useState, type FormEvent, type RefObject } from "react";
import ChatRobot from "./ChatRobot";
import { findPassages } from "../lib/passages";
import { postWithRetry, retryDelay } from "../lib/ai-retry";
import { findGuideTopics, guideTopics } from "../lib/app-guide";

type Source = { label: string; excerpt: string };
type Mode = "guide" | "document" | "explain";
type Explanation = { definition: string; example: string; realWorldScenario: string };
type Turn = { question: string; sources: Source[] } & (
  { mode: "document"; answer: string } |
  { mode: "guide"; topics: ReturnType<typeof findGuideTopics>; reply?: string } |
  { mode: "explain"; explanation: Explanation; documentNote?: string }
);

export default function DocumentChat({ text, open, onClose, headingRef }: {
  text?: string;
  open: boolean;
  onClose: () => void;
  headingRef: RefObject<HTMLHeadingElement | null>;
}) {
  const [question, setQuestion] = useState("");
  const [mode, setMode] = useState<Mode>("guide");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [waitSeconds, setWaitSeconds] = useState(0);
  const [pendingQuestion, setPendingQuestion] = useState("");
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
    const current = question.trim();
    if (!current || busy) return;
    if (mode === "guide") { showGuide(current); return; }
    if (!text) return;
    setError("");
    const previousTurn = visibleTurns.at(-1);
    const previousQuestion = previousTurn?.question;
    const matches = findPassages(text, current);
    const sources = matches.length ? matches : mode === "document"
      ? previousTurn?.sources.length ? previousTurn.sources : findPassages(text, current, true)
      : previousQuestion ? findPassages(text, previousQuestion) : [];
    setBusy(true);
    setPendingQuestion(current);
    try {
      const response = await postWithRetry("/api/ask", { question: current, sources, mode, previousQuestion }, AbortSignal.timeout(260000), setWaitSeconds);
      if (response.status === 429 && !response.headers.has("X-NeatNotes-AI-Limit")) {
        throw new Error(`Gemini's usage limit is active. Try again in about ${retryDelay(response)} seconds.`);
      }
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not answer.");
      if (mode === "explain") {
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
      setBusy(false);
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
        <button type="button" aria-pressed={mode === "document"} disabled={busy || !text} onClick={() => switchMode("document")}>Ask this document</button>
        <button type="button" aria-pressed={mode === "explain"} disabled={busy || !text} onClick={() => switchMode("explain")}>Explain this topic</button>
      </div>
      <div className="chat-turns" ref={historyRef} aria-live="polite" tabIndex={0} aria-label="Document chat messages">
        {!pendingQuestion && visibleTurns.length === 0 && (mode === "guide" ? (
          <div className="guide-welcome">
            <p><strong>Hi, I’m Nib.</strong> What would you like to do?</p>
            <ul>{guideTopics.map(({ title }) => <li key={title}><button type="button" disabled={busy} onClick={() => showGuide(title)}>{title}</button></li>)}</ul>
          </div>
        ) : <p className="chat-empty">{mode === "explain" ? "Enter a topic to get a definition and examples." : "Ask a question about your document."}</p>)}
        {pendingQuestion && (
          <div className="chat-turn">
            <p className="chat-question">{pendingQuestion}</p>
            <p className="chat-thinking">{waitSeconds ? `Retrying in ${waitSeconds}s` : mode === "explain" ? "Preparing an explanation…" : "Reading your notes…"}</p>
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
            ) : <p className="chat-answer" dir="auto">{turn.answer}</p>}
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
        : mode === "guide" ? "App guide questions stay on this page." : "Your question and matching excerpts are sent to Gemini.")}</p>
    </section>
  );
}
