import React, { useState, useEffect, useId, useRef } from 'react';
import { Radar, Crosshair, AlertTriangle, Sparkles, Ghost, Zap, RefreshCw, XCircle, WifiOff, House } from 'lucide-react';
import TerminalText from './TerminalText';
import { Translations } from '../types';

interface LocationScannerProps {
  isScanning: boolean;
  statusText: string;
  error?: string;
  // Set only when the action failed; without it the overlay shows the loading state.
  variant?: 'error' | 'offline';
  // Times TRY_AGAIN found no signal while the offline overlay was open.
  offlineRetries: number;
  hasSavedMissions: boolean;
  t: Translations;
  onRetry: () => void;
  onClose: () => void;
  onHome: () => void;
}

const focusRing = 'focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-spyCyan';

const LocationScanner: React.FC<LocationScannerProps> = ({ isScanning, statusText, error, variant, offlineRetries, hasSavedMissions, t, onRetry, onClose, onHome }) => {
  const [dots, setDots] = useState('');
  const [announcement, setAnnouncement] = useState('');
  const opener = useRef<HTMLElement | null>(null);
  const primaryRef = useRef<HTMLButtonElement>(null);
  const secondaryRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const bodyId = useId();

  const offline = variant === 'offline';
  const isError = variant === 'error';
  const failed = variant !== undefined;
  const visible = isScanning || failed;
  const offlineBody = hasSavedMissions ? t.offline_body_missions : t.offline_body_empty;

  useEffect(() => {
    if (isScanning && !failed) {
      const interval = setInterval(() => {
        setDots(prev => (prev.length >= 3 ? '' : prev + '.'));
      }, 500);
      return () => clearInterval(interval);
    }
  }, [isScanning, failed]);

  useEffect(() => {
    if (visible) opener.current = document.activeElement as HTMLElement | null;
  }, [visible]);

  useEffect(() => {
    if (failed) primaryRef.current?.focus();
  }, [failed, offline]);

  // Re-set the live text so screen readers read the message again after a failed retry.
  useEffect(() => {
    setAnnouncement('');
    if (offlineRetries === 0) return;
    const timer = setTimeout(() => setAnnouncement(offlineBody), 100);
    return () => clearTimeout(timer);
  }, [offlineRetries]);

  if (!visible) return null;

  const handleClose = () => {
    onClose();
    opener.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!failed) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      handleClose();
      return;
    }
    if (e.key !== 'Tab') return;
    e.preventDefault();
    const next = document.activeElement === primaryRef.current ? secondaryRef.current : primaryRef.current;
    next?.focus();
  };

  const dialogProps = failed
    ? { role: 'alertdialog', 'aria-modal': true, 'aria-labelledby': titleId, 'aria-describedby': bodyId, tabIndex: -1, onKeyDown: handleKeyDown }
    : {};

  return (
    <div {...dialogProps} className="fixed inset-0 z-[100] bg-spyDark/95 backdrop-blur-xl flex flex-col items-center justify-center-safe overflow-y-auto p-8 text-center animate-in fade-in duration-300 focus:outline-none">
      {offline ? (
        <div className="w-32 h-32 mb-8 shrink-0 border-4 border-spyAmber/30 rounded-full flex items-center justify-center">
          <WifiOff size={56} strokeWidth={1.5} className="text-spyAmber" aria-hidden="true" />
        </div>
      ) : (
        <div className="relative mb-12 shrink-0" aria-hidden="true">
          {/* Glow behind radar */}
          <div className={`absolute inset-0 rounded-full blur-[60px] animate-pulse motion-reduce:animate-none ${isError ? 'bg-spyRed/20' : 'bg-spyCyan/20'}`}></div>

          <div className={`w-48 h-48 border-4 rounded-full flex items-center justify-center relative overflow-hidden transition-colors ${isError ? 'border-spyRed/20' : 'border-spyCyan/20'}`}>
            <div className={`absolute inset-0 bg-gradient-to-tr from-transparent ${isError ? 'to-spyRed/5' : 'to-spyCyan/5'}`}></div>
            <Radar className={`${isError ? 'text-spyRed' : 'text-spyCyan'} w-24 h-24 ${isError ? '' : 'animate-spin-slow'}`} strokeWidth={1} />

            {/* Radar sweeper */}
            {!isError && <div className="absolute inset-0 border-r-4 border-spyCyan/40 rounded-full animate-spin motion-reduce:animate-none"></div>}
          </div>

          {/* Center Crosshair */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center">
             <Crosshair className={`${isError ? 'text-spyRed' : 'text-spyPink'} w-12 h-12 animate-pulse motion-reduce:animate-none`} />
             <Ghost size={20} className={`absolute animate-bounce motion-reduce:animate-none ${isError ? 'text-spyRed/50' : 'text-spyPink/50'}`} />
          </div>

          {/* Floating Particles */}
          <div className="absolute -top-4 -right-4 animate-bounce motion-reduce:animate-none delay-75"><Sparkles className={isError ? "text-spyRed" : "text-spyAmber"} size={24}/></div>
          <div className="absolute -bottom-4 -left-4 animate-bounce motion-reduce:animate-none delay-150"><Zap className={isError ? "text-spyRed" : "text-spyCyan"} size={24}/></div>
        </div>
      )}

      <div className="max-w-xs w-full self-stretch mx-auto space-y-6">
        <div className="space-y-2">
          <h2 id={titleId} className={`font-black text-3xl tracking-tighter uppercase ${offline ? 'text-spyAmber' : isError ? 'text-spyRed italic' : 'text-spyCyan italic'}`}>
            {offline ? t.offline_title : isError ? t.error_title : t.scanner_title}
          </h2>
          <div className="flex justify-center gap-1" aria-hidden="true">
             {[...Array(5)].map((_, i) => (
               <div key={i} className={`w-3 h-1 rounded-full ${offline ? 'bg-spyAmber' : `${isError ? 'bg-spyRed' : 'bg-spyCyan'} animate-pulse motion-reduce:animate-none`}`} style={{ animationDelay: `${i * 100}ms` }}></div>
             ))}
          </div>
        </div>

        {offline ? (
          <>
            <div key={offlineRetries} className={`bg-black/40 rounded-3xl p-6 border-2 border-spyAmber/30 ${offlineRetries > 0 ? 'action-pop' : ''}`}>
              <p id={bodyId} className="text-base font-bold text-white leading-snug">{offlineBody}</p>
            </div>
            <div aria-live="assertive" className="sr-only">{offlineRetries > 0 ? announcement : ''}</div>
            <div className="flex flex-col gap-3 pt-2">
              <button
                ref={primaryRef}
                onClick={onHome}
                className={`bg-spyAmber text-black font-black text-base uppercase rounded-2xl min-h-14 px-4 flex items-center justify-center gap-2 active:scale-95 transition-all ${focusRing}`}
              >
                <House size={20} aria-hidden="true" /> {t.offline_home}
              </button>
              <button
                ref={secondaryRef}
                onClick={onRetry}
                className={`bg-white/10 text-white/80 border-2 border-white/20 font-black text-sm uppercase rounded-2xl min-h-12 px-4 flex items-center justify-center gap-2 hover:bg-white/20 transition-all ${focusRing}`}
              >
                <RefreshCw size={18} aria-hidden="true" /> {t.retry}
              </button>
            </div>
          </>
        ) : isError ? (
          <div className="flex flex-col justify-center bg-black/40 rounded-3xl p-6 py-8 border-2 border-spyRed/20 shadow-inner">
            <div className="space-y-4">
              <div className="text-spyRed text-sm font-black flex items-center gap-3 justify-center">
                <AlertTriangle size={24} className="animate-bounce motion-reduce:animate-none shrink-0" aria-hidden="true" /> <span id={bodyId}>{error}</span>
              </div>
              <div className="flex flex-col gap-3 pt-2">
                <button
                  ref={primaryRef}
                  onClick={onRetry}
                  className={`bg-spyRed text-black font-black text-base uppercase rounded-2xl min-h-14 px-4 flex items-center justify-center gap-2 hover:scale-105 active:scale-95 motion-reduce:hover:scale-100 transition-all ${focusRing}`}
                >
                  <RefreshCw size={20} aria-hidden="true" /> {t.retry}
                </button>
                <button
                  ref={secondaryRef}
                  onClick={handleClose}
                  className={`bg-white/10 text-white/80 font-black text-sm uppercase rounded-2xl min-h-12 px-4 flex items-center justify-center gap-2 hover:bg-white/20 transition-all ${focusRing}`}
                >
                  <XCircle size={18} aria-hidden="true" /> {t.abort}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col justify-center bg-black/40 rounded-3xl p-6 border-2 border-white/5 h-24 shadow-inner">
            <p className="text-white text-sm font-black uppercase tracking-widest leading-tight" aria-hidden="true">
              <TerminalText text={`${statusText}${dots}`} delay={20} />
            </p>
            <p aria-live="polite" className="sr-only">{statusText}</p>
          </div>
        )}

        {!failed && (
          <div className="w-full bg-white/5 h-3 rounded-full overflow-hidden border-2 border-white/5 p-1">
            <div className="bg-gradient-to-r from-spyCyan to-spyPink h-full rounded-full animate-[loading_4s_ease-in-out_infinite] motion-reduce:animate-none shadow-[0_0_15px_#00f2ff]"></div>
          </div>
        )}

        {!failed && <p className="text-[10px] text-white/30 font-black uppercase tracking-[0.4em]">{t.scanner_calibrating}</p>}
      </div>

      <style>{`
        @keyframes loading {
          0% { width: 10%; }
          50% { width: 90%; }
          100% { width: 10%; }
        }
        .animate-spin-slow {
          animation: spin 8s linear infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-spin-slow { animation: none; }
        }
      `}</style>
    </div>
  );
};

export default LocationScanner;
