"use client";

import { useEffect, useRef } from "react";

const seenKey = "notionpk-vision-seen";

export default function MyVision() {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    try {
      if (!localStorage.getItem(seenKey)) {
        dialog.current?.showModal();
        localStorage.setItem(seenKey, "true");
      }
    } catch {
      // The header button remains available if the browser blocks storage.
    }
  }, []);

  return <>
    <button ref={trigger} type="button" className="note-secondary vision-trigger" aria-haspopup="dialog"
      onClick={() => dialog.current?.showModal()}>My Vision</button>
    <dialog ref={dialog} className="vision-dialog" aria-labelledby="vision-title"
      onClose={() => trigger.current?.focus({ preventScroll: true })}>
      <button type="button" className="remove-button vision-close" aria-label="Close My Vision"
        onClick={() => dialog.current?.close()}>×</button>
      <img className="vision-photo" src="/shoaib-hassan.jpg" width="80" height="80" alt="Shoaib Hassan" />
      <h2 id="vision-title">My Vision</h2>
      <p>I love helping others. I found tools like Notion expensive as a student, so I built NotionPK to make everyday document work easier.</p>
      <ul className="vision-audience">
        <li><strong>University students</strong><span>Turn lecture notes into revision sheets and practice questions.</span></li>
        <li><strong>Teachers and tutors</strong><span>Turn course material into summaries and study packs.</span></li>
        <li><strong>Small business owners</strong><span>Check catalog prices, calculate order estimates, and turn invoice amounts into KPI reports.</span></li>
      </ul>
      <p className="vision-signoff">Remember me in your prayers, guys!</p>
      <p className="vision-name">Shoaib Hassan</p>
    </dialog>
  </>;
}
