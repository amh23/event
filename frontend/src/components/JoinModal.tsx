import React, { useEffect, useRef, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { useNavigate } from '@tanstack/react-router';
import { X, QrCode, Keyboard } from 'lucide-react';

interface JoinModalProps {
  onClose: () => void;
}

const JoinModal: React.FC<JoinModalProps> = ({ onClose }) => {
  const navigate = useNavigate();
  const [mode, setMode] = useState<'code' | 'qr'>('code');
  const [code, setCode] = useState('');
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  useEffect(() => {
    if (mode === 'qr') {
      const scanner = new Html5QrcodeScanner("qr-reader", { fps: 10, qrbox: 250 }, false);
      scanner.render((decodedText) => {
        const codeMatch = decodedText.match(/\/join\/(\d+)$/);
        if (codeMatch) {
          scanner.clear();
          navigate({ to: '/join/$code', params: { code: codeMatch[1] } });
        }
      }, (err) => console.warn(err));
      scannerRef.current = scanner;
    }

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(console.error);
      }
    };
  }, [mode, navigate]);

  return (
    <div className="fixed inset-0 bg-background/90 backdrop-blur-md flex items-center justify-center z-[100] p-4">
      <div className="w-full max-w-md bg-surface-deep p-8 rounded-xl border border-border shadow-2xl relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-text-muted hover:text-text-primary">
          <X size={20} />
        </button>

        <h3 className="font-heading text-2xl font-bold mb-6">Join an Event</h3>

        <div className="flex bg-surface p-1 rounded-sm border border-border mb-8">
          <button 
            onClick={() => setMode('code')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 text-[10px] font-bold uppercase tracking-widest transition-all ${mode === 'code' ? 'bg-background text-accent-teal shadow-sm' : 'text-text-muted'}`}
          >
            <Keyboard size={14} /> Code
          </button>
          <button 
            onClick={() => setMode('qr')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 text-[10px] font-bold uppercase tracking-widest transition-all ${mode === 'qr' ? 'bg-background text-accent-teal shadow-sm' : 'text-text-muted'}`}
          >
            <QrCode size={14} /> Scanner
          </button>
        </div>

        {mode === 'code' ? (
          <div className="space-y-4">
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full bg-background border border-border rounded-sm px-4 py-4 text-center text-2xl font-bold tracking-[0.5em] text-text-primary focus:border-accent-teal outline-none transition-all"
              placeholder="000000"
              maxLength={6}
            />
            <button
              onClick={() => navigate({ to: '/join/$code', params: { code } })}
              disabled={code.length !== 6}
              className="w-full bg-accent-orange text-text-primary font-heading font-bold py-4 rounded-sm hover:brightness-110 disabled:opacity-50 transition-all"
            >
              Join Session
            </button>
          </div>
        ) : (
          <div id="qr-reader" className="w-full rounded-sm overflow-hidden" />
        )}
      </div>
    </div>
  );
};

export default JoinModal;
