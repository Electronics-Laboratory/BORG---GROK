import { Volume2 } from 'lucide-react';
import {
  COMPILATION_CLIPS,
  type CompilationClip,
  type EraId,
} from '../simulation/collectiveEngine';

interface EraPresetBarProps {
  activeEraId: EraId;
  activeClip: CompilationClip;
  isSpeaking: boolean;
  onSelectEra: (eraId: EraId) => void;
  onPlayClipVoice: (clip: CompilationClip) => void;
}

export function EraPresetBar({
  activeEraId,
  activeClip,
  isSpeaking,
  onSelectEra,
  onPlayClipVoice,
}: EraPresetBarProps) {
  return (
    <section
      id="compilation"
      aria-label="Compilation Era Presets"
      className="rounded-lg border border-[#1B2822] bg-[#0D1310] p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-base font-semibold text-[#E6ECE9]">
            Compilation Archive Eras
          </h2>
          <p className="mt-0.5 text-xs text-[#94A89F]">
            Load an iconic Collective broadcast from the compilation timeline or converse live below.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onPlayClipVoice(activeClip)}
          className="inline-flex items-center gap-2 rounded-md border border-[#243930] bg-[#121D18] px-3 py-2 text-xs font-medium text-[#E6ECE9] transition-colors hover:border-[#10B981] hover:text-emerald-300 focus-visible:outline-2 focus-visible:outline-[#10B981] whitespace-nowrap shrink-0"
        >
          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isSpeaking ? 'Replay Compilation Quote' : 'Play Compilation Quote'}</span>
        </button>
      </div>

      <div
        role="tablist"
        aria-label="Borg Collective Era"
        className="mt-3 flex flex-wrap gap-1.5 rounded-md border border-[#1B2822] bg-[#070B09] p-1"
      >
        {COMPILATION_CLIPS.map((clip) => {
          const active = clip.eraId === activeEraId;
          return (
            <button
              key={clip.eraId}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => onSelectEra(clip.eraId)}
              className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#10B981] ${
                active
                  ? 'bg-[#132920] text-emerald-300 border border-[#265441]'
                  : 'text-[#94A89F] hover:text-[#E6ECE9] border border-transparent'
              }`}
            >
              {clip.eraLabel}
            </button>
          );
        })}
      </div>

      <div className="mt-3 border-t border-[#1B2822] pt-3">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#94A89F]">
          <span className="font-medium text-[#E6ECE9]">{activeClip.sourceTitle}</span>
          <span>· Target: {activeClip.speciesTarget}</span>
        </div>
        <p className="mt-1.5 text-sm leading-relaxed text-[#CBD7D1]">
          “{activeClip.quote}”
        </p>
        <p className="mt-1 text-xs text-[#788D84]">
          {activeClip.contextLine} · {activeClip.voiceCadence}
        </p>
      </div>
    </section>
  );
}
