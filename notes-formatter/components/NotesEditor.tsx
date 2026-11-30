import { useState } from "react";
import type { FormattedNotes } from "../lib/notes";

export default function NotesEditor({ notes, onSave, onCancel }: {
  notes: FormattedNotes; onSave: (notes: FormattedNotes) => void; onCancel: () => void;
}) {
  const [title, setTitle] = useState(notes.title);
  const [sections, setSections] = useState(notes.sections.map((section, id) => ({
    id, heading: section.heading, paragraphs: section.paragraphs.join("\n\n"), bullets: section.bullets.join("\n"),
  })));
  const [nextId, setNextId] = useState(sections.length);
  const [error, setError] = useState("");

  function update(id: number, field: "heading" | "paragraphs" | "bullets", value: string) {
    setSections((items) => items.map((item) => item.id === id ? { ...item, [field]: value } : item));
  }

  return <form className="notes-editor" onSubmit={(event) => {
    event.preventDefault();
    const draft = { title: title.trim(), sections: sections.map(({ heading, paragraphs, bullets }) => ({
      heading: heading.trim(), paragraphs: paragraphs.split(/\n\s*\n/).map((line) => line.trim()).filter(Boolean),
      bullets: bullets.split("\n").map((line) => line.trim()).filter(Boolean),
    })) };
    if (!draft.title || !draft.sections.length || draft.sections.some((section) => !section.heading || !section.paragraphs.length && !section.bullets.length)) {
      setError("Give the notes a title and each section a heading and some text.");
      return;
    }
    onSave(draft);
  }}>
    <label>Title<input value={title} onChange={(event) => setTitle(event.target.value)} /></label>
    {sections.map((section, index) => <fieldset key={section.id}>
      <legend>Section {index + 1}</legend>
      <label>Heading<input value={section.heading} onChange={(event) => update(section.id, "heading", event.target.value)} /></label>
      <label>Paragraphs<textarea rows={4} value={section.paragraphs} onChange={(event) => update(section.id, "paragraphs", event.target.value)} /></label>
      <label>Bullets (one per line)<textarea rows={3} value={section.bullets} onChange={(event) => update(section.id, "bullets", event.target.value)} /></label>
      <button type="button" className="note-secondary" onClick={() => setSections((items) => items.filter(({ id }) => id !== section.id))}>Remove section</button>
    </fieldset>)}
    <div className="note-buttons">
      <button type="button" className="note-secondary" onClick={() => {
        setSections((items) => [...items, { id: nextId, heading: "", paragraphs: "", bullets: "" }]);
        setNextId((id) => id + 1);
      }}>Add section</button>
      <button className="primary rounded-lg px-3 py-2">Apply edits</button>
      <button type="button" className="note-secondary" onClick={onCancel}>Cancel</button>
    </div>
    {error && <p role="alert">{error}</p>}
  </form>;
}
