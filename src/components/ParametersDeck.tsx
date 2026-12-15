import type { SimulationParams } from '../simulation/collectiveEngine';

interface ParametersDeckProps {
  params: SimulationParams;
  chorusDepth: number;
  latencyMs: number;
  modulationLockPct: number;
  onChangeParams: (next: Partial<SimulationParams>) => void;
  onChangeChorusDepth: (depth: number) => void;
}

export function ParametersDeck({
  params,
  chorusDepth,
  latencyMs,
  modulationLockPct,
  onChangeParams,
  onChangeChorusDepth,
}: ParametersDeckProps) {
  return (
    <section
      id="parameters"
      aria-label="Collective Simulation Parameters"
      className="rounded-lg border border-[#1B2822] bg-[#0D1310] p-4"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-base font-semibold text-[#E6ECE9]">
          Hive Calibration Parameters
        </h2>
        <span className="font-mono text-xs text-[#94A89F] tabular-nums">
          Modulation Lock: {modulationLockPct}% · Link Latency: {latencyMs} ms
        </span>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="param-sync" className="font-medium text-[#CBD7D1]">
              Vinculum Synchronization
            </label>
            <span className="font-mono text-emerald-400 tabular-nums">
              {params.vinculumSync}%
            </span>
          </div>
          <input
            id="param-sync"
            type="range"
            min={20}
            max={100}
            step={1}
            value={params.vinculumSync}
            onChange={(e) =>
              onChangeParams({ vinculumSync: Number(e.target.value) })
            }
            className="hive-slider mt-2 w-full"
          />
          <p className="mt-1 text-[11px] text-[#788D84]">
            Controls drone neural density and adaptation speed.
          </p>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="param-freq" className="font-medium text-[#CBD7D1]">
              Adaptive Shield Frequency
            </label>
            <span className="font-mono text-emerald-400 tabular-nums">
              {params.adaptiveFrequencyHz.toFixed(1)} Hz
            </span>
          </div>
          <input
            id="param-freq"
            type="range"
            min={100}
            max={900}
            step={0.5}
            value={params.adaptiveFrequencyHz}
            onChange={(e) =>
              onChangeParams({ adaptiveFrequencyHz: Number(e.target.value) })
            }
            className="hive-slider mt-2 w-full"
          />
          <p className="mt-1 text-[11px] text-[#788D84]">
            Harmonic shield rotation carrier frequency.
          </p>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs">
            <label
              htmlFor="param-resistance"
              className="font-medium text-[#CBD7D1]"
            >
              Species Resistance Factor
            </label>
            <span className="font-mono text-amber-400 tabular-nums">
              {params.speciesResistance}%
            </span>
          </div>
          <input
            id="param-resistance"
            type="range"
            min={0}
            max={100}
            step={1}
            value={params.speciesResistance}
            onChange={(e) =>
              onChangeParams({ speciesResistance: Number(e.target.value) })
            }
            className="hive-slider mt-2 w-full"
          />
          <p className="mt-1 text-[11px] text-[#788D84]">
            Countermeasure resilience opposing assimilation rate.
          </p>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="param-chorus" className="font-medium text-[#CBD7D1]">
              Collective Chorus Layering
            </label>
            <span className="font-mono text-emerald-400 tabular-nums">
              {Math.round(chorusDepth * 100)}%
            </span>
          </div>
          <input
            id="param-chorus"
            type="range"
            min={0}
            max={100}
            step={5}
            value={Math.round(chorusDepth * 100)}
            onChange={(e) => onChangeChorusDepth(Number(e.target.value) / 100)}
            className="hive-slider mt-2 w-full"
          />
          <p className="mt-1 text-[11px] text-[#788D84]">
            Multi-voice sub-harmonic and metallic chorus blend.
          </p>
        </div>
      </div>
    </section>
  );
}
