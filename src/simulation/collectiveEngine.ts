export type EraId =
  | 'q_who'
  | 'best_of_both_worlds'
  | 'first_contact'
  | 'scorpion'
  | 'picard';

export type ThreatClass =
  | 'Irrelevant'
  | 'Superficial'
  | 'Incompatible'
  | 'Priority';

export type CollectivePhase =
  | 'Dormant'
  | 'Hailing'
  | 'Adapting'
  | 'Assimilating'
  | 'Perfection';

export type SubMatrixId = 'tactical' | 'adaptation' | 'assimilation' | 'vinculum';

export interface NodeConsensus {
  node: SubMatrixId;
  label: string;
  directive: string;
  weight: number;
}

export interface TacticalDelta {
  assimilationDelta: number;
  adaptationDelta: number;
  frequencyShiftHz: number;
  threatClass: ThreatClass;
  directiveLabel: string;
}

export interface SimulationParams {
  eraId: EraId;
  vinculumSync: number;
  adaptiveFrequencyHz: number;
  speciesResistance: number;
}

export interface SimulationState {
  eraId: EraId;
  phase: CollectivePhase;
  threatClass: ThreatClass;
  assimilationProgress: number;
  adaptationLevel: number;
  activeFrequencyHz: number;
  connectedDrones: number;
  cycleCount: number;
  focusedNode: SubMatrixId;
  lastDirective: string;
}

export interface CompilationClip {
  id: string;
  eraId: EraId;
  eraLabel: string;
  sourceTitle: string;
  contextLine: string;
  speciesTarget: string;
  quote: string;
  voiceCadence: string;
  defaultThreat: ThreatClass;
  defaultPhase: CollectivePhase;
  baselineAssimilation: number;
  baselineAdaptation: number;
  baselineFrequencyHz: number;
  consensus: NodeConsensus[];
}

export interface TransmissionEntry {
  id: string;
  origin: 'target' | 'collective' | 'preset';
  senderLabel: string;
  eraLabel: string;
  text: string;
  timestampLabel: string;
  threatClass?: ThreatClass;
  directiveLabel?: string;
  consensus?: NodeConsensus[];
  voiceCadence?: string;
}

export const SUB_MATRIX_NODES: Record<
  SubMatrixId,
  { id: SubMatrixId; title: string; role: string; sectorCode: string }
> = {
  vinculum: {
    id: 'vinculum',
    title: 'Vinculum Core',
    role: 'Synchronizes billions of drone neural transceivers into one plural voice.',
    sectorCode: 'Matrix 001',
  },
  tactical: {
    id: 'tactical',
    title: 'Tactical Sub-Matrix',
    role: 'Evaluates shield harmonics, weapon yield, and structural integrity fields.',
    sectorCode: 'Matrix 042',
  },
  adaptation: {
    id: 'adaptation',
    title: 'Adaptation Array',
    role: 'Rotates nutation frequencies to neutralize phaser and torpedo modulation.',
    sectorCode: 'Matrix 118',
  },
  assimilation: {
    id: 'assimilation',
    title: 'Assimilation Chamber',
    role: 'Deploys nanoprobes and integrates biological and technological traits.',
    sectorCode: 'Matrix 307',
  },
};

export const COMPILATION_CLIPS: CompilationClip[] = [
  {
    id: 'clip-q-who',
    eraId: 'q_who',
    eraLabel: 'Q Who (2365)',
    sourceTitle: 'TNG · System J-25 First Encounter',
    contextLine: 'Cube intercepts USS Enterprise-D beyond charted Federation space.',
    speciesTarget: 'Species 5618 (Human / Federation)',
    quote:
      'We are the Borg. Lower your shields and surrender your ships. We will add your biological and technological distinctiveness to our own. Your culture will adapt to service us. Resistance is futile.',
    voiceCadence: 'Measured, resonant unison across twelve thousand drones',
    defaultThreat: 'Superficial',
    defaultPhase: 'Hailing',
    baselineAssimilation: 12,
    baselineAdaptation: 38,
    baselineFrequencyHz: 244.6,
    consensus: [
      {
        node: 'vinculum',
        label: 'Vinculum Core',
        directive: 'Broadcast unified ultimatum on all Federation subspace bands.',
        weight: 0.94,
      },
      {
        node: 'tactical',
        label: 'Tactical Sub-Matrix',
        directive: 'Tractor beam lock established. Galaxy-class shields at 62% integrity.',
        weight: 0.88,
      },
      {
        node: 'adaptation',
        label: 'Adaptation Array',
        directive: 'Cataloguing phaser harmonics. Two hits required for full immunity.',
        weight: 0.79,
      },
      {
        node: 'assimilation',
        label: 'Assimilation Chamber',
        directive: 'Prepare cutting beam for primary computer core extraction.',
        weight: 0.84,
      },
    ],
  },
  {
    id: 'clip-wolf-359',
    eraId: 'best_of_both_worlds',
    eraLabel: 'Wolf 359 (2367)',
    sourceTitle: 'TNG · The Best of Both Worlds',
    contextLine: 'Borg Cube advances toward Sector 001 against Starfleet armada.',
    speciesTarget: 'United Federation of Planets',
    quote:
      'The Federation has been decadent. Your species are minor irritants. Freedom is irrelevant. Self-determination is irrelevant. You must comply.',
    voiceCadence: 'Overlapping baritone and alto chorus with relentless tempo',
    defaultThreat: 'Irrelevant',
    defaultPhase: 'Assimilating',
    baselineAssimilation: 44,
    baselineAdaptation: 72,
    baselineFrequencyHz: 318.2,
    consensus: [
      {
        node: 'vinculum',
        label: 'Vinculum Core',
        directive: 'Reject diplomatic negotiation. Autonomy parameters dismissed.',
        weight: 0.97,
      },
      {
        node: 'tactical',
        label: 'Tactical Sub-Matrix',
        directive: 'Thirty-nine starships intercepted at Wolf 359 perimeter.',
        weight: 0.92,
      },
      {
        node: 'adaptation',
        label: 'Adaptation Array',
        directive: 'Deflector pulse neutralized. Shield nutation shifted +42.4 Hz.',
        weight: 0.91,
      },
      {
        node: 'assimilation',
        label: 'Assimilation Chamber',
        directive: 'Select human command tactical liaison for Sector 001 entry.',
        weight: 0.95,
      },
    ],
  },
  {
    id: 'clip-first-contact',
    eraId: 'first_contact',
    eraLabel: 'First Contact (2063 / 2373)',
    sourceTitle: 'Star Trek: First Contact · Temporal Incursion',
    contextLine: 'Drones convert Enterprise-E decks into a localized atmospheric alcove.',
    speciesTarget: 'USS Enterprise-E Crew',
    quote:
      'Re-modulate shield protection. Target structural integrity field. We are the Borg. You will be assimilated. Resistance is futile.',
    voiceCadence: 'Dense metallic chorus reverberating across shipboard corridors',
    defaultThreat: 'Priority',
    defaultPhase: 'Adapting',
    baselineAssimilation: 58,
    baselineAdaptation: 86,
    baselineFrequencyHz: 412.8,
    consensus: [
      {
        node: 'vinculum',
        label: 'Vinculum Core',
        directive: 'Establish secondary interplexing beacon on deflector dish.',
        weight: 0.93,
      },
      {
        node: 'tactical',
        label: 'Tactical Sub-Matrix',
        directive: 'Deck 16 plasma conduits secured. Target structural integrity field.',
        weight: 0.89,
      },
      {
        node: 'adaptation',
        label: 'Adaptation Array',
        directive: 'Rotating personal forcefield modulation after three kinetic impacts.',
        weight: 0.96,
      },
      {
        node: 'assimilation',
        label: 'Assimilation Chamber',
        directive: 'Nanoprobe aerosol dispersed through environmental ventilation.',
        weight: 0.91,
      },
    ],
  },
  {
    id: 'clip-scorpion',
    eraId: 'scorpion',
    eraLabel: 'Scorpion (2374)',
    sourceTitle: 'Voyager · Fluidic Space Anomaly',
    contextLine: 'Collective confronts Species 8472 biological resistance.',
    speciesTarget: 'Species 8472 (Fluidic Space)',
    quote:
      'The weak must perish. Species 8472 is fluidic space. Their biological distinctiveness is incompatible with our own. They must be destroyed.',
    voiceCadence: 'Cold, clipped unison prioritized for high-throughput tactical order',
    defaultThreat: 'Incompatible',
    defaultPhase: 'Adapting',
    baselineAssimilation: 18,
    baselineAdaptation: 49,
    baselineFrequencyHz: 519.4,
    consensus: [
      {
        node: 'vinculum',
        label: 'Vinculum Core',
        directive: 'Override assimilation mandate. Initiate total extermination protocol.',
        weight: 0.98,
      },
      {
        node: 'tactical',
        label: 'Tactical Sub-Matrix',
        directive: 'Fifteen cubes lost in Sector 104. Reroute bio-molecular warheads.',
        weight: 0.94,
      },
      {
        node: 'adaptation',
        label: 'Adaptation Array',
        directive: 'Cellular immunity resists nanoprobes. Requesting modified emitter.',
        weight: 0.62,
      },
      {
        node: 'assimilation',
        label: 'Assimilation Chamber',
        directive: 'Biological assimilation aborted due to extreme cellular rejection.',
        weight: 0.45,
      },
    ],
  },
  {
    id: 'clip-picard',
    eraId: 'picard',
    eraLabel: 'Frontier Day (2401)',
    sourceTitle: 'Picard · Unified Fleet Synchronization',
    contextLine: 'Collective neural lattice bridges organic transceivers across the fleet.',
    speciesTarget: 'Sol System Defense Fleet',
    quote:
      'Your distinctiveness has ended. The evolution is complete. We are the future. Resistance is futile.',
    voiceCadence: 'Sub-harmonic unison amplified across thousands of linked vessels',
    defaultThreat: 'Priority',
    defaultPhase: 'Perfection',
    baselineAssimilation: 84,
    baselineAdaptation: 94,
    baselineFrequencyHz: 604.0,
    consensus: [
      {
        node: 'vinculum',
        label: 'Vinculum Core',
        directive: 'Carrier wave propagated across fleet-wide neural receivers.',
        weight: 0.99,
      },
      {
        node: 'tactical',
        label: 'Tactical Sub-Matrix',
        directive: 'Orbital defense grid locked to Collective formation vector.',
        weight: 0.95,
      },
      {
        node: 'adaptation',
        label: 'Adaptation Array',
        directive: 'Zero vulnerability detected across conventional phaser bands.',
        weight: 0.97,
      },
      {
        node: 'assimilation',
        label: 'Assimilation Chamber',
        directive: 'Biological integration complete without cortical alcove hardware.',
        weight: 0.96,
      },
    ],
  },
];

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function getClipByEra(eraId: EraId): CompilationClip {
  return (
    COMPILATION_CLIPS.find((clip) => clip.eraId === eraId) ?? COMPILATION_CLIPS[0]
  );
}

export function createInitialSimulationState(eraId: EraId = 'q_who'): SimulationState {
  const clip = getClipByEra(eraId);
  return {
    eraId: clip.eraId,
    phase: clip.defaultPhase,
    threatClass: clip.defaultThreat,
    assimilationProgress: clip.baselineAssimilation,
    adaptationLevel: clip.baselineAdaptation,
    activeFrequencyHz: clip.baselineFrequencyHz,
    connectedDrones: 12480,
    cycleCount: 1,
    focusedNode: 'vinculum',
    lastDirective: clip.consensus[0].directive,
  };
}

export function validateHailInput(rawText: string): {
  valid: boolean;
  trimmed: string;
  error?: string;
} {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return {
      valid: false,
      trimmed: '',
      error: 'Enter a transmission or tactical hail before sending.',
    };
  }
  if (trimmed.length < 3) {
    return {
      valid: false,
      trimmed,
      error: 'Transmission must contain at least 3 characters.',
    };
  }
  if (trimmed.length > 500) {
    return {
      valid: false,
      trimmed,
      error: 'Transmission exceeds the 500-character subspace packet limit.',
    };
  }
  return { valid: true, trimmed };
}

export function computeVinculumCoherence(params: SimulationParams): {
  coherencePct: number;
  modulationLockPct: number;
  activeDrones: number;
  latencyMs: number;
} {
  const sync = clamp(params.vinculumSync, 0, 100);
  const resistance = clamp(params.speciesResistance, 0, 100);
  const freqBonus = ((clamp(params.adaptiveFrequencyHz, 100, 900) - 100) / 800) * 14;

  const coherencePct = Math.round(clamp(sync * 0.85 - resistance * 0.22 + 24, 8, 100));
  const modulationLockPct = Math.round(
    clamp(sync * 0.55 + freqBonus - resistance * 0.28 + 32, 5, 100)
  );
  const activeDrones = Math.round(4200 + sync * 185 - resistance * 28);
  const latencyMs = Math.round(clamp(190 - sync * 1.45 + resistance * 0.65, 12, 260));

  return {
    coherencePct,
    modulationLockPct,
    activeDrones: Math.max(640, activeDrones),
    latencyMs,
  };
}

export function deriveCollectivePhase(
  assimilationProgress: number,
  adaptationLevel: number,
  threatClass: ThreatClass
): CollectivePhase {
  if (assimilationProgress >= 92) return 'Perfection';
  if (assimilationProgress >= 45) return 'Assimilating';
  if (adaptationLevel >= 65 || threatClass === 'Incompatible') return 'Adapting';
  if (assimilationProgress > 0) return 'Hailing';
  return 'Dormant';
}

export function applyTacticalDelta(
  state: SimulationState,
  delta: TacticalDelta,
  params: SimulationParams
): SimulationState {
  const resistanceFactor = 1 - clamp(params.speciesResistance, 0, 100) / 140;
  const syncFactor = 0.65 + clamp(params.vinculumSync, 0, 100) / 200;

  const scaledAssimilation = Math.round(
    delta.assimilationDelta * resistanceFactor * syncFactor
  );
  const scaledAdaptation = Math.round(delta.adaptationDelta * syncFactor);

  const nextAssimilation = clamp(
    state.assimilationProgress + scaledAssimilation,
    0,
    100
  );
  const nextAdaptation = clamp(state.adaptationLevel + scaledAdaptation, 0, 100);
  const nextFrequency = Number(
    clamp(state.activeFrequencyHz + delta.frequencyShiftHz, 100, 900).toFixed(1)
  );

  const coherence = computeVinculumCoherence({
    ...params,
    adaptiveFrequencyHz: nextFrequency,
  });

  return {
    ...state,
    phase: deriveCollectivePhase(nextAssimilation, nextAdaptation, delta.threatClass),
    threatClass: delta.threatClass,
    assimilationProgress: nextAssimilation,
    adaptationLevel: nextAdaptation,
    activeFrequencyHz: nextFrequency,
    connectedDrones: coherence.activeDrones,
    cycleCount: state.cycleCount + 1,
    lastDirective: delta.directiveLabel,
  };
}

export function selectCompilationPreset(
  eraId: EraId,
  params: SimulationParams
): {
  preset: CompilationClip;
  nextState: SimulationState;
  nextParams: SimulationParams;
} {
  const preset = getClipByEra(eraId);
  const nextParams: SimulationParams = {
    ...params,
    eraId: preset.eraId,
    adaptiveFrequencyHz: preset.baselineFrequencyHz,
  };
  const coherence = computeVinculumCoherence(nextParams);

  return {
    preset,
    nextParams,
    nextState: {
      eraId: preset.eraId,
      phase: preset.defaultPhase,
      threatClass: preset.defaultThreat,
      assimilationProgress: preset.baselineAssimilation,
      adaptationLevel: preset.baselineAdaptation,
      activeFrequencyHz: preset.baselineFrequencyHz,
      connectedDrones: coherence.activeDrones,
      cycleCount: 1,
      focusedNode: 'vinculum',
      lastDirective: preset.consensus[0].directive,
    },
  };
}

export function formatFrequencyHz(hz: number): string {
  return `${hz.toFixed(1)} Hz`;
}
