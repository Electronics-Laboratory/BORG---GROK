import {
  formatFrequencyHz,
  type SimulationState,
  type ThreatClass,
} from '../simulation/collectiveEngine';

interface TelemetryStripProps {
  state: SimulationState;
  coherencePct: number;
}

function threatIndicator(threat: ThreatClass): {
  glyph: string;
  colorClass: string;
} {
  switch (threat) {
    case 'Incompatible':
      return { glyph: '▲', colorClass: 'text-amber-400' };
    case 'Priority':
      return { glyph: '■', colorClass: 'text-rose-400' };
    case 'Superficial':
      return { glyph: '◆', colorClass: 'text-emerald-400' };
    default:
      return { glyph: '●', colorClass: 'text-[#94A89F]' };
  }
}

export function TelemetryStrip({ state, coherencePct }: TelemetryStripProps) {
  const threat = threatIndicator(state.threatClass);

  return (
    <section
      aria-label="Collective Telemetry"
      className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-[#1B2822] bg-[#1B2822] sm:grid-cols-4"
    >
      <div className="bg-[#0D1310] px-4 py-3">
        <div className="text-xs font-medium text-[#94A89F]">Assimilation</div>
        <div className="mt-1 flex items-baseline gap-1.5">
          <span
            data-testid="metric-assimilation"
            className="font-mono text-2xl font-semibold text-[#E6ECE9] tabular-nums"
          >
            {state.assimilationProgress}
          </span>
          <span className="font-mono text-xs text-[#94A89F]">%</span>
        </div>
        <div className="mt-1 font-mono text-xs text-[#788D84]">
          Phase: {state.phase}
        </div>
      </div>

      <div className="bg-[#0D1310] px-4 py-3">
        <div className="text-xs font-medium text-[#94A89F]">Adaptation</div>
        <div className="mt-1 flex items-baseline gap-1.5">
          <span
            data-testid="metric-adaptation"
            className="font-mono text-2xl font-semibold text-[#E6ECE9] tabular-nums"
          >
            {state.adaptationLevel}
          </span>
          <span className="font-mono text-xs text-[#94A89F]">%</span>
        </div>
        <div className="mt-1 font-mono text-xs text-[#788D84] tabular-nums">
          Sync coherence: {coherencePct}%
        </div>
      </div>

      <div className="bg-[#0D1310] px-4 py-3">
        <div className="text-xs font-medium text-[#94A89F]">Shield Harmonic</div>
        <div className="mt-1 flex items-baseline gap-1.5">
          <span
            data-testid="metric-frequency"
            className="font-mono text-2xl font-semibold text-[#E6ECE9] tabular-nums"
          >
            {state.activeFrequencyHz.toFixed(1)}
          </span>
          <span className="font-mono text-xs text-[#94A89F]">Hz</span>
        </div>
        <div className="mt-1 font-mono text-xs text-[#788D84] truncate">
          {formatFrequencyHz(state.activeFrequencyHz)} nutation
        </div>
      </div>

      <div className="bg-[#0D1310] px-4 py-3">
        <div className="text-xs font-medium text-[#94A89F]">Threat Class</div>
        <div className="mt-1 flex items-center gap-1.5">
          <span
            data-testid="metric-threat"
            className={`font-mono text-lg font-semibold ${threat.colorClass}`}
          >
            <span aria-hidden="true" className="mr-1">
              {threat.glyph}
            </span>
            {state.threatClass}
          </span>
        </div>
        <div
          className="mt-1 font-mono text-xs text-[#788D84] truncate"
          title={state.lastDirective}
        >
          {state.lastDirective}
        </div>
      </div>
    </section>
  );
}
