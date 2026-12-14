import { useEffect, useState } from 'react';
import { formatFileSize } from '../lib/format';
import type { ResumeFile } from '../types';
import { Button } from './ui/Button';
import { Icon } from './ui/Icon';
import { Modal } from './ui/Modal';
import { Notice } from './ui/Notice';

function dataUrlToBlob(dataUrl: string): Blob {
  const [head, body] = dataUrl.split(',');
  const mime = /data:([^;]+)/.exec(head)?.[1] ?? 'application/octet-stream';
  const bin = atob(body);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

/** Previews an in-memory File or a stored resume record. PDFs render inline; DOCX offers download. */
export function ResumePreview({ open, onClose, file }: { open: boolean; onClose: () => void; file: File | ResumeFile }) {
  const [url, setUrl] = useState<string | null>(null);
  const isPdf = file.name.toLowerCase().endsWith('.pdf');

  useEffect(() => {
    if (!open) return;
    let objectUrl: string | null = null;
    if (file instanceof File) objectUrl = URL.createObjectURL(file);
    else if (file.dataUrl) {
      try {
        objectUrl = URL.createObjectURL(dataUrlToBlob(file.dataUrl));
      } catch {
        objectUrl = null;
      }
    }
    setUrl(objectUrl);
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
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
              className="inline-flex h-11 items-center gap-2 rounded-full border border-navy-200 bg-white px-5 text-[15px] font-medium text-navy-900 hover:bg-navy-50"
            >
              <Icon name="upload" className="rotate-180" /> Download
            </a>
          )}
          <Button onClick={onClose}>Close</Button>
        </>
      }
    >
      {!url ? (
        <Notice tone="neutral" title="Preview not available">
          This resume was too large to keep in browser storage, so only its details were saved. In a production system the file would be fetched securely from the server.
        </Notice>
      ) : isPdf ? (
        <iframe src={url} title={`Resume: ${file.name}`} className="h-[65vh] w-full rounded-xl border border-navy-100 bg-navy-50" />
      ) : (
        <div className="flex flex-col items-center rounded-xl border border-navy-100 bg-navy-50/50 px-6 py-12 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white text-brand-blue ring-1 ring-navy-100">
            <Icon name="file" size={26} />
          </span>
          <p className="mt-4 font-medium text-navy-900">{file.name}</p>
          <p className="mt-1 max-w-sm text-sm text-navy-500">Word documents (DOCX) can't be displayed inside the browser. Use Download to open it in Word or Google Docs.</p>
        </div>
      )}
    </Modal>
  );
}
