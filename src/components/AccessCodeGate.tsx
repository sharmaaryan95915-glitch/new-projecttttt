import { useState, type FormEvent } from 'react';
import { Button } from './ui/Button';
import { Icon } from './ui/Icon';
import { TextField } from './ui/Field';
import { BorderBeam } from './magicui/border-beam';
import { Particles } from './magicui/particles';

interface Props {
  title: string;
  description: string;
  fieldLabel: string;
  buttonLabel: string;
  onSubmit: (code: string) => Promise<{ ok: true } | { ok: false; error: string }>;
  candidateName?: string;
}

/** Locked panel with an access-code input. Verification is client-side only (prototype). */
export function AccessCodeGate({ title, description, fieldLabel, buttonLabel, onSubmit, candidateName }: Props) {
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!code.trim()) {
      setError('Please enter your access code.');
      return;
    }
    setBusy(true);
    const res = await onSubmit(code);
    setBusy(false);
    if (!res.ok) setError(res.error);
  };

  return (
    <div className="relative mx-auto grid max-w-4xl overflow-hidden rounded-3xl border border-navy-100 bg-surface shadow-[0_30px_80px_-40px_rgba(10,26,58,0.35)] md:grid-cols-[1fr_1.15fr]">
      <BorderBeam size={160} duration={9} colorFrom="#2EC6EE" colorTo="#2F6EF6" borderWidth={1.5} />
      <div className="relative flex flex-col justify-between overflow-hidden bg-ink-deep p-8 text-white">
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: 'linear-gradient(rgba(46,198,238,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(46,198,238,0.15) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
          aria-hidden="true"
        />
        <Particles className="absolute inset-0" quantity={40} color="#7fdcf6" />
        <div className="relative">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10 text-brand-cyan">
            <Icon name="lock" size={22} />
          </span>
          <p className="mt-8 font-display font-wide text-3xl font-extrabold uppercase leading-none">Restricted<br />Access</p>
        </div>
        <p className="relative mt-10 text-sm text-white/60">
          {candidateName ? <>Signed in as <span className="font-medium text-white">{candidateName}</span></> : 'Candidate access'}
        </p>
      </div>
      <form onSubmit={submit} className="p-8 sm:p-10" noValidate>
        <h2 className="text-xl font-semibold text-navy-900">{title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-navy-500">{description}</p>
        <div className="mt-7">
          <TextField
            label={fieldLabel}
            name="access-code"
            type={show ? 'text' : 'password'}
            autoComplete="off"
            spellCheck={false}
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              setError(undefined);
            }}
            error={error}
            placeholder="Enter access code"
            required
            className="font-mono tracking-wider"
          />
          <label className="mt-3 inline-flex cursor-pointer items-center gap-2 text-sm text-navy-500">
            <input type="checkbox" className="h-4 w-4 rounded-sm border-navy-300 text-brand-blue focus:ring-brand-blue" checked={show} onChange={(e) => setShow(e.target.checked)} />
            Show code
          </label>
        </div>
        <Button type="submit" size="lg" icon="unlock" className="mt-7 w-full" disabled={busy}>
          {busy ? 'Verifying…' : buttonLabel}
        </Button>
        <p className="mt-5 text-xs leading-relaxed text-navy-400">
          The access code is shared by the Pay&Serve hiring team and is verified securely on our server.
        </p>
      </form>
    </div>
  );
}
