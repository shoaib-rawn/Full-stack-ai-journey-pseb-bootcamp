import type { Format, FormatProps } from "../lib/types";

const formats: { id: Format; name: string; marks: string }[] = [
  { id: "clean", name: "Clean", marks: "iiibii" },
  { id: "study", name: "Study", marks: "ibiibi" },
  { id: "revision", name: "Revision", marks: "iiiii" },
];

export default function FormatSelector({ format, onSelect, mobile = false }: FormatProps & { mobile?: boolean }) {
  if (mobile) {
    return (
      <div className="mobile-preview-formats" role="group" aria-label="Preview style">
        {formats.map(({ id, name }) => (
          <button key={id} type="button" className={`preview-format-button${format === id ? " active" : ""}`}
            aria-pressed={format === id} onClick={() => onSelect(id)}>{name}</button>
        ))}
      </div>
    );
  }

  return (
    <fieldset className="formats">
      <legend>Choose a style</legend>
      <div className="format-options">
        {formats.map(({ id, name, marks }) => (
          <label className="format-card" key={id}>
            <input type="radio" name="format" value={id} checked={format === id} onChange={() => onSelect(id)} />
            <span className={`mini-page ${id}-page`} aria-hidden="true">
              {Array.from(marks, (Mark, index) => Mark === "b" ? <b key={index} /> : <i key={index} />)}
            </span>
            <strong>{name}</strong><span className="selected-tick" aria-hidden="true">✓</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
