import React, { useState } from 'react';
import { Award, CheckCircle2, Download, Printer, ShieldCheck, X } from 'lucide-react';
import { CertificateRecord } from '../types';
import { AqoonHubMark } from './Header';

interface CertificateModalProps {
  certificate: CertificateRecord;
  onClose: () => void;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({
  certificate,
  onClose,
}) => {
  const [downloaded, setDownloaded] = useState(false);

  const formattedDate = new Date(certificate.issuedAt).toLocaleDateString('so-SO', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const handleDownloadPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1600;
    canvas.height = 1120;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background & Double Emerald Frame
    ctx.fillStyle = '#F5FBF4';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(48, 48, canvas.width - 96, canvas.height - 96);

    ctx.strokeStyle = '#006A47';
    ctx.lineWidth = 8;
    ctx.strokeRect(64, 64, canvas.width - 128, canvas.height - 128);

    ctx.strokeStyle = '#0B8F62';
    ctx.lineWidth = 2;
    ctx.strokeRect(84, 84, canvas.width - 168, canvas.height - 168);

    // Subtle corner emerald diamonds
    ctx.fillStyle = '#006A47';
    [
      [84, 84],
      [canvas.width - 84, 84],
      [84, canvas.height - 84],
      [canvas.width - 84, canvas.height - 84],
    ].forEach(([cx, cy]) => {
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.fill();
    });

    // Header Wordmark
    ctx.textAlign = 'center';
    ctx.fillStyle = '#006A47';
    ctx.font = 'bold 42px Georgia, serif';
    ctx.fillText('AqoonHub', canvas.width / 2, 185);

    ctx.fillStyle = '#4E5D53';
    ctx.font = '600 20px system-ui, sans-serif';
    ctx.fillText('SHAHAADADA DHAMMAYSTIRKA KOORSADA', canvas.width / 2, 232);

    // Thin divider
    ctx.strokeStyle = '#DCE6DC';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(520, 268);
    ctx.lineTo(1080, 268);
    ctx.stroke();

    // Recipient
    ctx.fillStyle = '#4E5D53';
    ctx.font = '400 24px system-ui, sans-serif';
    ctx.fillText('Waxaa si rasmi ah loogu guddoonsiiyay', canvas.width / 2, 345);

    ctx.fillStyle = '#171D19';
    ctx.font = 'bold 62px Georgia, serif';
    ctx.fillText(certificate.studentName, canvas.width / 2, 435);

    // Course statement
    ctx.fillStyle = '#4E5D53';
    ctx.font = '400 24px system-ui, sans-serif';
    ctx.fillText('si guul leh u dhammaystiray dhammaan casharrada iyo imtixaannada koorsada:', canvas.width / 2, 515);

    ctx.fillStyle = '#006A47';
    ctx.font = 'bold 40px Georgia, serif';
    // Simple wrapping for long titles
    const words = certificate.courseTitle.split(' ');
    const lines: string[] = [];
    let current = '';
    for (const w of words) {
      const test = current ? `${current} ${w}` : w;
      if (ctx.measureText(test).width > 1180 && current) {
        lines.push(current);
        current = w;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    lines.slice(0, 2).forEach((line, idx) => {
      ctx.fillText(line, canvas.width / 2, 590 + idx * 54);
    });

    // Footer metadata line
    const footerY = 860;
    ctx.strokeStyle = '#DCE6DC';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(200, footerY - 30);
    ctx.lineTo(620, footerY - 30);
    ctx.moveTo(980, footerY - 30);
    ctx.lineTo(1400, footerY - 30);
    ctx.stroke();

    ctx.fillStyle = '#171D19';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillText(certificate.instructorName || 'Macallinka AqoonHub', 410, footerY + 10);
    ctx.fillStyle = '#4E5D53';
    ctx.font = '400 18px system-ui, sans-serif';
    ctx.fillText('Macallinka Koorsada', 410, footerY + 42);

    ctx.fillStyle = '#171D19';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillText(formattedDate, 1190, footerY + 10);
    ctx.fillStyle = '#4E5D53';
    ctx.font = '400 18px system-ui, sans-serif';
    ctx.fillText('Taariikhda La Bixiyay', 1190, footerY + 42);

    // Verification bar
    ctx.fillStyle = '#4E5D53';
    ctx.font = '600 18px monospace';
    ctx.fillText(
      `ID: ${certificate.id}   ·   VERIFY CODE: ${certificate.verifyCode}`,
      canvas.width / 2,
      985
    );

    const link = document.createElement('a');
    link.download = `AqoonHub-Certificate-${certificate.verifyCode}.png`;
    link.href = canvas.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 3000);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0D1F18]/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={`Shahaadada ${certificate.courseTitle}`}
    >
      <div className="bg-white dark:bg-[#14221C] rounded-3xl w-full max-w-4xl shadow-2xl border border-[#DCE6DC] dark:border-[#24382F] overflow-hidden my-auto">
        {/* Toolbar */}
        <div className="no-print px-5 py-4 border-b border-[#DCE6DC] dark:border-[#24382F] bg-[#F5FBF4] dark:bg-[#101B16] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#006A47] dark:text-[#6EE0B0]">
            <Award className="w-4 h-4" />
            <span>Shahaadada AqoonHub</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadPng}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#006A47] hover:bg-[#0B8F62] text-white text-xs font-semibold transition-colors"
            >
              {downloaded ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
              {downloaded ? 'Waa la soo dejiyay!' : 'Soo Dejiso PNG'}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#DCE6DC] dark:border-[#2A4238] bg-white dark:bg-[#1A2D25] hover:bg-[#E7F2E8] dark:hover:bg-[#233930] text-xs font-semibold text-[#171D19] dark:text-[#ECF4EF] transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              Daabac
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Xir shahaadada"
              className="p-2 rounded-lg text-[#4E5D53] dark:text-[#A3B8AC] hover:bg-[#E7F2E8] dark:hover:bg-[#233930]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Certificate Surface */}
        <div className="p-4 sm:p-8 bg-[#F5FBF4] dark:bg-[#0D1712]">
          <div
            id="printable-certificate"
            className="relative bg-white text-[#171D19] border-4 border-[#006A47] rounded-2xl p-6 sm:p-12 text-center space-y-6 shadow-sm"
          >
            <div className="absolute inset-2.5 border border-[#0B8F62]/45 rounded-xl pointer-events-none" />

            <div className="relative space-y-2">
              <div className="inline-flex items-center justify-center gap-2.5">
                <AqoonHubMark />
                <span className="font-editorial text-2xl font-bold tracking-tight text-[#006A47]">
                  AqoonHub
                </span>
              </div>
              <p className="text-[11px] sm:text-xs font-semibold tracking-[0.2em] uppercase text-[#4E5D53]">
                Shahaadada Dhammaystirka Koorsada
              </p>
            </div>

            <div className="relative space-y-3 py-2">
              <p className="text-sm text-[#4E5D53]">Waxaa si rasmi ah loogu guddoonsiiyay</p>
              <h2 className="font-editorial text-3xl sm:text-5xl font-bold text-[#171D19]">
                {certificate.studentName}
              </h2>
              <p className="text-sm text-[#4E5D53] max-w-xl mx-auto">
                in uu/ay si guul leh u dhammaystiray/dhammaystirtay dhammaan casharrada iyo shuruudaha koorsada:
              </p>
              <h3 className="font-editorial text-xl sm:text-3xl font-semibold text-[#006A47] max-w-2xl mx-auto leading-snug pt-1">
                {certificate.courseTitle}
              </h3>
            </div>

            <div className="relative grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-xl mx-auto pt-6">
              <div className="border-t border-[#DCE6DC] pt-3">
                <p className="font-editorial text-base font-semibold text-[#171D19]">
                  {certificate.instructorName || 'Macallinka AqoonHub'}
                </p>
                <p className="text-xs text-[#4E5D53]">Macallinka Koorsada</p>
              </div>
              <div className="border-t border-[#DCE6DC] pt-3">
                <p className="font-editorial text-base font-semibold text-[#171D19]">
                  {formattedDate}
                </p>
                <p className="text-xs text-[#4E5D53]">Taariikhda La Bixiyay</p>
              </div>
            </div>

            <div className="relative pt-4 flex flex-wrap items-center justify-center gap-3 text-xs text-[#4E5D53] font-mono tabular-nums">
              <span className="inline-flex items-center gap-1.5 text-[#006A47] font-semibold">
                <ShieldCheck className="w-4 h-4" />
                Hubinta: {certificate.verifyCode}
              </span>
              <span aria-hidden="true">·</span>
              <span>ID: {certificate.id}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
