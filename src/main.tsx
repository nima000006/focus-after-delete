import { StrictMode, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { focusAfterDelete, type Target } from './focus';
import './style.css';

const initialRows = [
  { id: 'ops-b7', name: 'Apollo', owner: 'Platform' },
  { id: 'ops-c2', name: 'Beacon', owner: 'Accessibility' },
  { id: 'ops-a9', name: 'Comet', owner: 'Design Systems' },
];
type Row = typeof initialRows[number];
type Pending = { target: Target | null };

function App() {
  const [rows, setRows] = useState(initialRows);
  const [reverse, setReverse] = useState(false);
  const [broken, setBroken] = useState(false);
  const [selected, setSelected] = useState<Row | null>(null);
  const [details, setDetails] = useState<Row | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const pending = useRef<Pending | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const empty = useRef<HTMLHeadingElement>(null);
  const edits = useRef(new Map<string, HTMLButtonElement>());
  const deletes = useRef(new Map<string, HTMLButtonElement>());
  const visible = reverse ? [...rows].reverse() : rows;

  useLayoutEffect(() => {
    const modal = dialog.current;
    if (selected && modal && !modal.open) {
      modal.showModal();
      cancel.current?.focus();
    } else if (!selected && pending.current) {
      const { target } = pending.current;
      pending.current = null;
      modal?.close();
      if (target?.type === 'empty') {
        empty.current?.focus();
      } else if (target) {
        const node = (target.type === 'edit' ? edits : deletes).current.get(target.id);
        (node ?? empty.current)?.focus();
      }
    }
  }, [selected]);

  function finish(remove: boolean) {
    if (!selected) return;
    if (!remove) {
      pending.current = { target: { type: 'delete', id: selected.id } };
    } else {
      pending.current = { target: broken ? null : focusAfterDelete(visible.map(row => row.id), selected.id) };
      setRows(rows.filter(row => row.id !== selected.id));
      if (details?.id === selected.id) setDetails(null);
      setAnnouncement(`Deleted ${selected.name}.`);
    }
    setSelected(null);
  }

  return (
    <main>
      <header>
        <p className="eyebrow">Keyboard accessibility lab</p>
        <h1>Focus After Delete</h1>
        <p>Delete a row using the keyboard. In the fixed demo, focus lands on the next row’s Details button, the previous row if needed, or the empty state.</p>
      </header>
      <section aria-labelledby="workspace">
        <h2 id="workspace">Workspace projects</h2>
        <div className="controls">
          <label><input type="checkbox" checked={broken} onChange={event => setBroken(event.target.checked)} /> Compare without focus recovery</label>
          <button type="button" onClick={() => setReverse(!reverse)} aria-pressed={reverse}>Reverse row order</button>
          <button type="button" onClick={() => { setRows(initialRows); setDetails(null); setAnnouncement('Demo reset.'); }}>Reset rows</button>
        </div>
        {visible.length ? (
          <table>
            <caption>Demo projects ({visible.length})</caption>
            <thead><tr><th scope="col">Project</th><th scope="col">Team</th><th scope="col">Actions</th></tr></thead>
            <tbody>{visible.map(row => (
              <tr key={row.id}>
                <th scope="row">{row.name}</th><td>{row.owner}</td>
                <td><div className="actions">
                  <button type="button" aria-label={`Details for ${row.name}`} ref={node => { if (node) edits.current.set(row.id, node); else edits.current.delete(row.id); }} onClick={() => setDetails(row)}>Details</button>
                  <button type="button" aria-label={`Delete ${row.name}`} ref={node => { if (node) deletes.current.set(row.id, node); else deletes.current.delete(row.id); }} onClick={() => setSelected(row)}>Delete</button>
                </div></td>
              </tr>
            ))}</tbody>
          </table>
        ) : <h3 ref={empty} tabIndex={-1}>No projects left</h3>}
        {details && <p className="details"><strong>{details.name}</strong> · {details.owner}</p>}
        <p role="status" aria-atomic="true">{announcement}</p>
      </section>
      <dialog ref={dialog} aria-labelledby="delete-title" aria-describedby="delete-description" onCancel={event => { event.preventDefault(); finish(false); }}>
        <h2 id="delete-title">Delete {selected?.name}?</h2>
        <p id="delete-description">This removes the project from this demo.</p>
        <div className="actions">
          <button type="button" ref={cancel} onClick={() => finish(false)}>Cancel</button>
          <button type="button" className="danger" onClick={() => finish(true)}>Delete project</button>
        </div>
      </dialog>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
