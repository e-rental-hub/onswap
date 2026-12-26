'use client';
import { useState } from 'react';

const MIN_REASON = 10;

/** Suspend asks for a reason first; restoring only asks to confirm. */
export default function ModerateButton({ what, suspended, note, onSubmit }: {
  what: 'account' | 'ad';
  suspended: boolean;
  /** What will happen, shown before confirming */
  note: string;
  /** Resolves to an error message, or nothing when it worked */
  onSubmit: (reason: string) => Promise<string | void>;
}) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    if (saving) return;
    setSaving(true);
    setError('');
    const failure = await onSubmit(reason.trim());
    setSaving(false);
    if (failure) { setError(failure); return; }
    setOpen(false);
    setReason('');
  };

  const verb = suspended ? 'Lift suspension' : `Suspend ${what}`;

  if (!open) return (
    <button onClick={() => setOpen(true)} className="btn-ghost w-full py-2.5 text-sm rounded-xl"
      style={suspended ? undefined : { color: '#f87171', borderColor: 'rgba(239,68,68,0.3)' }}>
      {verb}
    </button>
  );

  return (
    <div className="rounded-xl p-4" style={{ border: '1px solid var(--border)' }}>
      <p className="text-sm mb-3" style={{ color: 'var(--text-primary)' }}>{note}</p>
      {!suspended && (
        <label className="block text-sm mb-3" style={{ color: 'var(--text-primary)' }}>
          Reason (the user will see this)
          <textarea className="input-dark text-sm w-full mt-2" rows={3} maxLength={500} value={reason} disabled={saving}
            onChange={(e) => setReason(e.target.value)} />
        </label>
      )}
      {error && <p role="alert" className="text-sm mb-3" style={{ color: '#f87171' }}>{error}</p>}
      <div className="flex gap-3">
        <button onClick={() => { setOpen(false); setError(''); }} disabled={saving} className="btn-ghost flex-1 py-2.5 rounded-xl text-sm">Go back</button>
        <button onClick={submit} disabled={saving || (!suspended && reason.trim().length < MIN_REASON)}
          className="btn-pi flex-1 py-2.5 rounded-xl text-sm">
          {saving ? 'Working…' : suspended ? 'Confirm' : 'Confirm suspension'}
        </button>
      </div>
    </div>
  );
}
