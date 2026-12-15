import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { borgChorusEngine } from './audio/borgChorusEngine';
import { ConsensusPanel } from './components/ConsensusPanel';
import { EraPresetBar } from './components/EraPresetBar';
import { ParametersDeck } from './components/ParametersDeck';
import { TelemetryStrip } from './components/TelemetryStrip';
import { TransmissionConsole } from './components/TransmissionConsole';
import { UnimatrixCanvas } from './components/UnimatrixCanvas';
import {
  applyTacticalDelta,
  computeVinculumCoherence,
  createInitialSimulationState,
  getClipByEra,
  selectCompilationPreset,
  type CompilationClip,
  type EraId,
  type NodeConsensus,
  type SimulationParams,
  type SimulationState,
  type SubMatrixId,
  type TacticalDelta,
  type TransmissionEntry,
} from './simulation/collectiveEngine';

function formatClock(date: Date): string {
  return date.toTimeString().slice(0, 8);
}

function buildInitialTransmissions(clip: CompilationClip): TransmissionEntry[] {
  return [
    {
      id: `preset-${clip.id}`,
      origin: 'preset',
      senderLabel: 'The Borg Collective',
      eraLabel: clip.eraLabel,
      text: clip.quote,
      timestampLabel: 'Archive',
      threatClass: clip.defaultThreat,
      directiveLabel: clip.consensus[0].directive,
      consensus: clip.consensus,
      voiceCadence: clip.voiceCadence,
    },
  ];
}

export default function App() {
  const initialClip = getClipByEra('q_who');

  const [params, setParams] = useState<SimulationParams>({
    eraId: 'q_who',
    vinculumSync: 84,
    adaptiveFrequencyHz: initialClip.baselineFrequencyHz,
    speciesResistance: 26,
  });

  const [simState, setSimState] = useState<SimulationState>(() =>
    createInitialSimulationState('q_who')
  );

  const [consensus, setConsensus] = useState<NodeConsensus[]>(
    initialClip.consensus
  );
  const [transmissions, setTransmissions] = useState<TransmissionEntry[]>(() =>
    buildInitialTransmissions(initialClip)
  );
  const [isThinking, setIsThinking] = useState(false);
  const [isSpeakingId, setIsSpeakingId] = useState<string | null>(null);
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [chorusDepth, setChorusDepth] = useState(0.85);
  const [apiError, setApiError] = useState<string | null>(null);

  const chorusDepthRef = useRef(chorusDepth);
  chorusDepthRef.current = chorusDepth;

  const activeClip = useMemo(() => getClipByEra(params.eraId), [params.eraId]);
  const coherence = useMemo(() => computeVinculumCoherence(params), [params]);

  useEffect(() => {
    return () => {
      borgChorusEngine.stop();
    };
  }, []);

  const handleStopSpeaking = useCallback(() => {
    borgChorusEngine.stop();
    setIsSpeakingId(null);
  }, []);

  const speakText = useCallback(
    async (entryId: string, text: string, cadence?: string) => {
      setApiError(null);
      setIsSpeakingId(entryId);
      try {
        const res = await fetch('/api/collective/speak', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, cadence }),
        });
        const data = (await res.json()) as {
          audioBase64?: string;
          error?: string;
        };
        if (!res.ok || !data.audioBase64) {
          throw new Error(data.error || 'Voice synthesis failed.');
        }

        await borgChorusEngine.playBase64Wav(data.audioBase64, {
          chorusDepth: chorusDepthRef.current,
          onStart: () => setIsSpeakingId(entryId),
          onEnd: () => setIsSpeakingId(null),
          onError: (err) => {
            setIsSpeakingId(null);
            setApiError(err.message);
          },
        });
      } catch (err) {
        setIsSpeakingId(null);
        setApiError(err instanceof Error ? err.message : 'Unable to synthesize Collective voice.');
      }
    },
    []
  );

  const handleSelectEra = useCallback(
    (eraId: EraId) => {
      borgChorusEngine.stop();
      setIsSpeakingId(null);
      setApiError(null);
      const { preset, nextParams, nextState } = selectCompilationPreset(
        eraId,
        params
      );
      setParams(nextParams);
      setSimState(nextState);
      setConsensus(preset.consensus);
      setTransmissions((prev) => [
        ...prev,
        {
          id: `preset-${preset.id}-${Date.now()}`,
          origin: 'preset',
          senderLabel: 'The Borg Collective',
          eraLabel: preset.eraLabel,
          text: preset.quote,
          timestampLabel: formatClock(new Date()),
          threatClass: preset.defaultThreat,
          directiveLabel: preset.consensus[0].directive,
          consensus: preset.consensus,
          voiceCadence: preset.voiceCadence,
        },
      ]);
    },
    [params]
  );

  const handleResetSimulation = useCallback(() => {
    borgChorusEngine.stop();
    setIsSpeakingId(null);
    setApiError(null);
    const clip = getClipByEra('q_who');
    setParams({
      eraId: 'q_who',
      vinculumSync: 84,
      adaptiveFrequencyHz: clip.baselineFrequencyHz,
      speciesResistance: 26,
    });
    setSimState(createInitialSimulationState('q_who'));
    setConsensus(clip.consensus);
    setTransmissions(buildInitialTransmissions(clip));
  }, []);

  const handleChangeParams = useCallback((patch: Partial<SimulationParams>) => {
    setParams((prev) => {
      const next = { ...prev, ...patch };
      const nextCoherence = computeVinculumCoherence(next);
      setSimState((s) => ({
        ...s,
        activeFrequencyHz: next.adaptiveFrequencyHz,
        connectedDrones: nextCoherence.activeDrones,
      }));
      return next;
    });
  }, []);

  const handleSelectNode = useCallback((nodeId: SubMatrixId) => {
    setSimState((prev) => ({ ...prev, focusedNode: nodeId }));
  }, []);

  const handleSubmitHail = useCallback(
    async (message: string) => {
      setApiError(null);
      const outgoingId = `hail-${Date.now()}`;
      const outgoingEntry: TransmissionEntry = {
        id: outgoingId,
        origin: 'target',
        senderLabel: 'Target Vessel',
        eraLabel: activeClip.eraLabel,
        text: message,
        timestampLabel: formatClock(new Date()),
      };

      const nextHistory = [...transmissions, outgoingEntry];
      setTransmissions(nextHistory);
      setIsThinking(true);

      try {
        const res = await fetch('/api/collective/respond', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message,
            eraId: params.eraId,
            params,
            state: simState,
            history: nextHistory.slice(-6).map((t) => ({
              origin: t.origin,
              text: t.text,
            })),
          }),
        });

        const payload = (await res.json()) as {
          collectiveStatement?: string;
          voiceCadence?: string;
          tacticalDelta?: TacticalDelta;
          consensus?: NodeConsensus[];
          error?: string;
        };

        if (!res.ok || !payload.collectiveStatement || !payload.tacticalDelta) {
          throw new Error(
            payload.error || 'Collective neural matrix returned an invalid payload.'
          );
        }

        const updatedState = applyTacticalDelta(
          simState,
          payload.tacticalDelta,
          params
        );
        setSimState(updatedState);
        setParams((prev) => ({
          ...prev,
          adaptiveFrequencyHz: updatedState.activeFrequencyHz,
        }));

        if (Array.isArray(payload.consensus) && payload.consensus.length > 0) {
          setConsensus(payload.consensus);
        }

        const replyId = `collective-${Date.now()}`;
        const replyEntry: TransmissionEntry = {
          id: replyId,
          origin: 'collective',
          senderLabel: 'The Borg Collective',
          eraLabel: activeClip.eraLabel,
          text: payload.collectiveStatement,
          timestampLabel: formatClock(new Date()),
          threatClass: payload.tacticalDelta.threatClass,
          directiveLabel: payload.tacticalDelta.directiveLabel,
          consensus: payload.consensus,
          voiceCadence: payload.voiceCadence,
        };

        setTransmissions((prev) => [...prev, replyEntry]);
        setIsThinking(false);

        if (autoSpeak) {
          void speakText(replyId, payload.collectiveStatement, payload.voiceCadence);
        }
      } catch (err) {
        setIsThinking(false);
        setApiError(
          err instanceof Error
            ? err.message
            : 'Unable to reach Collective agent server.'
        );
      }
    },
    [activeClip.eraLabel, autoSpeak, params, simState, speakText, transmissions]
  );

  return (
    <div className="min-h-screen bg-[#070A09] text-[#E6ECE9]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="border-b border-[#1B2822] bg-[#0A0F0D]">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          <a
            href="#simulation"
            className="font-display text-lg font-bold tracking-tight text-[#E6ECE9] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#10B981]"
          >
            The Collective
          </a>

          <nav
            aria-label="Primary sections"
            className="hidden items-center gap-6 text-sm font-medium text-[#94A89F] md:flex"
          >
            <a
              href="#simulation"
              className="transition-colors hover:text-[#E6ECE9] whitespace-nowrap shrink-0"
            >
              Simulation
            </a>
            <a
              href="#compilation"
              className="transition-colors hover:text-[#E6ECE9] whitespace-nowrap shrink-0"
            >
              Compilation
            </a>
            <a
              href="#sub-matrices"
              className="transition-colors hover:text-[#E6ECE9] whitespace-nowrap shrink-0"
            >
              Sub-Matrices
            </a>
            <a
              href="#parameters"
              className="transition-colors hover:text-[#E6ECE9] whitespace-nowrap shrink-0"
            >
              Parameters
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handleResetSimulation}
              className="rounded-md border border-[#243930] bg-[#121D18] px-4 py-2 text-xs font-medium text-[#E6ECE9] transition-colors hover:border-[#10B981] hover:text-emerald-300 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#10B981]"
            >
              Reset Simulation
            </button>
          </div>
        </div>
      </header>

      <main
        id="simulation"
        className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6"
      >
        <div className="mb-6 flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#E6ECE9] sm:text-3xl text-balance">
              Borg Collective Hive Mind Simulation
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-[#94A89F]">
              Interactive multi-node AI agent modeling the plural Borg Collective voice across five Star Trek compilation eras.
            </p>
          </div>
          <div className="font-mono text-xs text-[#788D84] tabular-nums">
            Active Epoch: {activeClip.eraLabel} · Vinculum Cycle {simState.cycleCount}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left Stage: Interactive Unimatrix Lattice + Telemetry + Era Archive + Calibration */}
          <div className="space-y-5 lg:col-span-7">
            <UnimatrixCanvas
              state={simState}
              params={params}
              isThinking={isThinking}
              isSpeaking={isSpeakingId !== null}
              onSelectNode={handleSelectNode}
            />

            <TelemetryStrip
              state={simState}
              coherencePct={coherence.coherencePct}
            />

            <EraPresetBar
              activeEraId={params.eraId}
              activeClip={activeClip}
              isSpeaking={isSpeakingId === `clip-${activeClip.id}`}
              onSelectEra={handleSelectEra}
              onPlayClipVoice={(clip) =>
                void speakText(`clip-${clip.id}`, clip.quote, clip.voiceCadence)
              }
            />

            <ConsensusPanel
              focusedNode={simState.focusedNode}
              consensus={consensus}
              onSelectNode={handleSelectNode}
            />

            <ParametersDeck
              params={params}
              chorusDepth={chorusDepth}
              latencyMs={coherence.latencyMs}
              modulationLockPct={coherence.modulationLockPct}
              onChangeParams={handleChangeParams}
              onChangeChorusDepth={setChorusDepth}
            />
          </div>

          {/* Right Console: Subspace Transmission Log & Live AI Agent Hailing */}
          <div className="lg:col-span-5 lg:sticky lg:top-6">
            <TransmissionConsole
              transmissions={transmissions}
              isThinking={isThinking}
              isSpeakingId={isSpeakingId}
              autoSpeak={autoSpeak}
              apiError={apiError}
              onToggleAutoSpeak={() => setAutoSpeak((v) => !v)}
              onSubmitHail={handleSubmitHail}
              onSpeakTransmission={(entry) =>
                void speakText(entry.id, entry.text, entry.voiceCadence)
              }
              onStopSpeaking={handleStopSpeaking}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
