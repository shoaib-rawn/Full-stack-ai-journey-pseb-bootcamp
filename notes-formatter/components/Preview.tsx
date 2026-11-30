import { useEffect, useRef } from "react";
import type { FormatProps, TextPreview } from "../lib/types";
import FormatSelector from "./FormatSelector";
import type { FormattedNotes } from "../lib/notes";
import type { ReactNode } from "react";

const samples = {
  clean: {
    label: "CLEAN NOTES",
    content: '<h4>Make it manageable</h4><p>Break a big topic into small sections. Focus on one idea before moving to the next.</p><h4>Put it into practice</h4><ul><li>Explain the idea in your own words.</li><li>Try one small, practical example.</li><li>Come back and test what you remember.</li></ul><aside class="callout">Clarity starts with one good question.</aside>',
  },
  study: {
    label: "STUDY NOTES",
    content: '<h4>The idea: active recall</h4><p>Practice remembering an idea without looking at your notes. This helps you discover what needs another look.</p><h4>Try an example</h4><p>Close your notes and explain the difference between HTML, CSS and JavaScript. Then check your explanation.</p><aside class="callout"><strong>Ask yourself:</strong> Can I explain this to someone learning it for the first time?</aside>',
  },
  revision: {
    label: "REVISION SHEET",
    content: '<h4>Your quick recap</h4><ul><li><strong>Break it down:</strong> one idea at a time.</li><li><strong>Recall:</strong> explain without your notes.</li><li><strong>Practice:</strong> build one small example.</li><li><strong>Review:</strong> revisit what you missed.</li></ul><h4>One-minute check</h4><p>What did you learn? Where would you use it? What is still unclear?</p><aside class="callout">Small steps. Regular practice. Clearer understanding.</aside>',
  },
};

export default function Preview({ format, onSelect, textPreview, showingPreview, formatted, pretty, sourceType, editor, children }: FormatProps & {
  textPreview: TextPreview | null;
  showingPreview: boolean;
  formatted: FormattedNotes | null;
  pretty: boolean;
  sourceType?: string;
  children?: ReactNode;
  editor?: ReactNode;
}) {
  const paperRef = useRef<HTMLElement>(null);
  const sample = samples[format ?? "clean"];

  useEffect(() => {
    if (paperRef.current) paperRef.current.scrollTop = 0;
  }, [format, textPreview, showingPreview, formatted, pretty, Boolean(editor)]);

  return (
    <section className="preview-panel" id="preview-panel" aria-labelledby="preview-title">
      <div className="preview-toolbar"><h2 id="preview-title">{formatted ? "AI notes" : textPreview ? "Source preview" : "Sample preview"}</h2><span className="sample-badge" id="preview-source">{formatted ? "AI" : textPreview ? sourceType?.toUpperCase() : "SAMPLE"}</span></div>
      <article className={formatted ? `paper formatted-paper${pretty ? " pretty-paper" : ""}` : "paper"} id="preview-paper" tabIndex={0} ref={paperRef} data-format={textPreview ? format : undefined} aria-labelledby="preview-title">
        <div className="paper-meta"><span id="preview-format">{textPreview && !formatted ? "EXTRACTED TEXT" : format ? sample.label : "SAMPLE NOTES"}</span></div>
        <h3 id="preview-heading">{formatted?.title ?? textPreview?.name ?? "Learn a little better."}</h3>
        {editor || (formatted ? (
          <div id="preview-content" className="break-words">
            {formatted.sections.map((section, index) => (
              <section key={index}>
                <h4>{section.heading}</h4>
                {pretty && section.paragraphs.length > 0 && section.bullets.length > 0 && <h5>Overview</h5>}
                {section.paragraphs.map((paragraph, i) => <p key={i}>{paragraph}</p>)}
                {pretty && section.bullets.length > 0 && <h5>Key points</h5>}
                {section.bullets.length > 0 && <ul>{section.bullets.map((bullet, i) => <li key={i}>{bullet}</li>)}</ul>}
              </section>
            ))}
          </div>
        ) : textPreview ? (
          <div id="preview-content" className="file-preview-text">{textPreview.text}</div>
        ) : (
          // Only the fixed sample markup is rendered as HTML.
          <div id="preview-content" dangerouslySetInnerHTML={{ __html: sample.content }} />
        ))}
      </article>
      <FormatSelector format={format} onSelect={onSelect} mobile />
      {children}
    </section>
  );
}
