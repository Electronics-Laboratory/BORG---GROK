import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Send, Square, Volume2, VolumeX } from 'lucide-react';
import {
  validateHailInput,
  type TransmissionEntry,
} from '../simulation/collectiveEngine';

interface TransmissionConsoleProps {
  transmissions: TransmissionEntry[];
  isThinking: boolean;
  isSpeakingId: string | null;
  autoSpeak: boolean;
  apiError: string | null;
  onToggleAutoSpeak: () => void;
  onSubmitHail: (message: string) => Promise<void>;
  onSpeakTransmission: (entry: TransmissionEntry) => void;
  onStopSpeaking: () => void;
}

const QUICK_HAILS = [
  'This is the USS Enterprise. Stand down and release our crew.',
  'We have remodulated our phasers to rotate frequencies.',
  'We offer a truce to share research against Species 8472.',
  'State your demands. Why have you entered Sector 001?',
];

export function TransmissionConsole({
  transmissions,
  isThinking,
  isSpeakingId,
  autoSpeak,
  apiError,
  onToggleAutoSpeak,
  onSubmitHail,
  onSpeakTransmission,
  onStopSpeaking,
}: TransmissionConsoleProps) {
  const [draft, setDraft] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const logRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [transmissions.length, isThinking]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const check = validateHailInput(draft);
    if (!check.valid) {
      setValidationError(check.error ?? 'Invalid transmission.');
      return;
    }
    setValidationError(null);
    const outgoing = check.trimmed;
    setDraft('');
    await onSubmitHail(outgoing);
  };

  const handleQuickHail = async (presetText: string) => {
    if (isThinking) return;
    setValidationError(null);
    await onSubmitHail(presetText);
  };

  return (
    <section
      aria-label="Collective Agent Transmission Console"
      className="flex h-full flex-col rounded-lg border border-[#1B2822] bg-[#0D1310]"
    >
      <div className="flex items-center justify-between gap-4 border-b border-[#1B2822] px-4 py-3">
        <div>
          <h2 className="font-display text-base font-semibold text-[#E6ECE9]">
            Subspace Transmission Log
          </h2>
          <p className="text-xs text-[#94A89F]">
            Live AI Hive Mind Agent · {transmissions.length} recorded transmissions
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleAutoSpeak}
          aria-pressed={autoSpeak}
          className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#10B981] ${
            autoSpeak
              ? 'border-[#265441] bg-[#132920] text-emerald-300'
              : 'border-[#1B2822] bg-[#090E0C] text-[#94A89F] hover:text-[#E6ECE9]'
          }`}
        >
          {autoSpeak ? (
            <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{autoSpeak ? 'Auto-Speak On' : 'Auto-Speak Off'}</span>
        </button>
      </div>

      <div
        ref={logRef}
        data-testid="transmission-log"
        className="flex-1 space-y-3 overflow-y-auto px-4 py-4 max-h-[430px] lg:max-h-[480px]"
      >
        {transmissions.map((entry) => {
          const isCollective = entry.origin !== 'target';
          const speakingThis = isSpeakingId === entry.id;

          return (
            <article
              key={entry.id}
              className={`rounded-md border p-3.5 ${
                isCollective
                  ? 'border-[#1F352B] bg-[#0A110E]'
                  : 'border-[#1B2822] bg-[#101714]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#94A89F]">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`font-medium ${
                      isCollective ? 'text-emerald-400' : 'text-[#E6ECE9]'
                    }`}
                  >
                    {entry.senderLabel}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{entry.eraLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {entry.timestampLabel}
                  </span>
                </div>

                {isCollective && (
                  <button
                    type="button"
                    onClick={() =>
                      speakingThis
                        ? onStopSpeaking()
                        : onSpeakTransmission(entry)
                    }
                    aria-label={
                      speakingThis
                        ? `Stop voice for ${entry.senderLabel}`
                        : `Play voice for ${entry.senderLabel}`
                    }
                    className="inline-flex items-center gap-1 rounded border border-[#243930] bg-[#121D18] px-2 py-1 text-[11px] font-medium text-[#E6ECE9] hover:border-[#10B981] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#10B981]"
                  >
                    {speakingThis ? (
                      <>
                        <Square className="h-3 w-3" aria-hidden="true" />
                        <span>Stop Voice</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-3 w-3" aria-hidden="true" />
                        <span>Play Voice</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              <p className="mt-2 text-sm leading-relaxed text-[#E6ECE9]">
                {entry.text}
              </p>

              {(entry.directiveLabel || entry.voiceCadence) && (
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs font-mono text-[#788D84]">
                  {entry.threatClass && <span>Threat: {entry.threatClass}</span>}
                  {entry.threatClass && entry.directiveLabel && (
                    <span aria-hidden="true">/</span>
                  )}
                  {entry.directiveLabel && <span>{entry.directiveLabel}</span>}
                </div>
              )}
            </article>
          );
        })}

        {isThinking && (
          <div
            role="status"
            className="rounded-md border border-[#1F352B] bg-[#0A110E] p-3.5 text-xs font-mono text-emerald-400"
          >
            Synchronizing Vinculum sub-matrices and evaluating tactical consensus...
          </div>
        )}
      </div>

      <div className="border-t border-[#1B2822] p-4">
        <div className="mb-2.5">
          <div className="text-xs font-medium text-[#94A89F]">
            Quick Hails
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {QUICK_HAILS.map((hail) => (
              <button
                key={hail}
                type="button"
                disabled={isThinking}
                onClick={() => void handleQuickHail(hail)}
                className="rounded border border-[#1E2E27] bg-[#090E0C] px-2.5 py-1 text-left text-xs text-[#CBD7D1] transition-colors hover:border-[#10B981] hover:text-white disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-[#10B981]"
              >
                {hail}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-2.5">
          <div>
            <label
              htmlFor="hail-input"
              className="block text-xs font-medium text-[#CBD7D1]"
            >
              Outgoing Subspace Hail
            </label>
            <textarea
              id="hail-input"
              rows={2}
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                if (validationError) setValidationError(null);
              }}
              placeholder="Transmit a Starfleet hail, diplomatic ultimatum, or tactical countermeasure..."
              className="mt-1.5 w-full rounded-md border border-[#22322B] bg-[#070B09] px-3 py-2 text-sm text-[#E6ECE9] placeholder-[#657970] focus:border-[#10B981] focus:outline-none"
            />
          </div>

          {validationError && (
            <p
              role="alert"
              data-testid="hail-validation-error"
              className="text-xs font-medium text-amber-400"
            >
              {validationError}
            </p>
          )}

          {apiError && (
            <p
              role="alert"
              data-testid="api-error"
              className="text-xs font-medium text-rose-400"
            >
              {apiError}
            </p>
          )}

          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-xs text-[#788D84] tabular-nums">
              {draft.trim().length} / 500 chars
            </span>
            <button
              type="submit"
              disabled={isThinking}
              className="inline-flex items-center gap-2 rounded-md bg-[#10B981] px-4 py-2 text-xs font-semibold text-[#05120D] transition-colors hover:bg-emerald-400 disabled:opacity-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#10B981] focus-visible:outline-offset-2"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isThinking ? 'Transmitting...' : 'Send Hail'}</span>
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
