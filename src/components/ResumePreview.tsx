import { useEffect, useState } from 'react';
import { formatFileSize } from '../lib/format';
import { Button } from './ui/Button';
import { Icon } from './ui/Icon';
import { Modal } from './ui/Modal';
import { Notice } from './ui/Notice';

/** A resume either still in the browser (File) or stored on the server (loaded on demand). */
export type ResumeSource = File | { name: string; size: number; load: () => Promise<Blob> };

/** Previews a resume. PDFs render inline; DOCX files offer a download. */
export function ResumePreview({ open, onClose, file }: { open: boolean; onClose: () => void; file: ResumeSource }) {
  const [url, setUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const isPdf = file.name.toLowerCase().endsWith('.pdf');

  useEffect(() => {
    if (!open) return;
    let objectUrl: string | null = null;
    let cancelled = false;
    setStatus('loading');
    const ready = (blob: Blob) => {
      if (cancelled) return;
      objectUrl = URL.createObjectURL(blob);
      setUrl(objectUrl);
      setStatus('ready');
    };
    if (file instanceof File) ready(file);
    else file.load().then(ready, () => !cancelled && setStatus('error'));
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      setUrl(null);
    };
  }, [open, file]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Resume preview"
      subtitle={`${file.name} · ${formatFileSize(file.size)}`}
      size="xl"
      footer={
        <>
          {url && (
            <a
              href={url}
              download={file.name}
              className="inline-flex h-11 items-center gap-2 rounded-full border border-navy-200 bg-surface px-5 text-[15px] font-medium text-navy-900 hover:bg-navy-50"
            >
              <Icon name="upload" className="rotate-180" /> Download
            </a>
          )}
          <Button onClick={onClose}>Close</Button>
        </>
      }
    >
      {status === 'loading' ? (
        <div className="grid h-[40vh] place-items-center text-sm text-navy-500">Loading resume…</div>
      ) : status === 'error' || !url ? (
        <Notice tone="error" title="Couldn't load the resume">Please try again in a moment.</Notice>
      ) : isPdf ? (
        <iframe src={url} title={`Resume: ${file.name}`} className="h-[65vh] w-full rounded-xl border border-navy-100 bg-navy-50" />
      ) : (
        <div className="flex flex-col items-center rounded-xl border border-navy-100 bg-navy-50/50 px-6 py-12 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-surface text-brand-blue ring-1 ring-navy-100">
            <Icon name="file" size={26} />
          </span>
          <p className="mt-4 font-medium text-navy-900">{file.name}</p>
          <p className="mt-1 max-w-sm text-sm text-navy-500">Word documents (DOCX) can't be displayed inside the browser. Use Download to open it in Word or Google Docs.</p>
        </div>
      )}
    </Modal>
  );
}
