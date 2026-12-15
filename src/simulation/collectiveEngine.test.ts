import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyTacticalDelta,
  computeVinculumCoherence,
  createInitialSimulationState,
  formatFrequencyHz,
  selectCompilationPreset,
  validateHailInput,
} from './collectiveEngine';

test('validateHailInput rejects empty and oversized transmissions cleanly', () => {
  assert.equal(validateHailInput('   ').valid, false);
  assert.equal(validateHailInput('hi').valid, false);
  assert.equal(validateHailInput('a'.repeat(501)).valid, false);

  const ok = validateHailInput('  Lower your shields and stand down.  ');
  assert.equal(ok.valid, true);
  assert.equal(ok.trimmed, 'Lower your shields and stand down.');
});

test('computeVinculumCoherence responds deterministically to sync and resistance', () => {
  const highSync = computeVinculumCoherence({
    eraId: 'q_who',
    vinculumSync: 95,
    adaptiveFrequencyHz: 500,
    speciesResistance: 10,
  });
  const highResistance = computeVinculumCoherence({
    eraId: 'q_who',
    vinculumSync: 45,
    adaptiveFrequencyHz: 200,
    speciesResistance: 85,
  });

  assert.ok(highSync.coherencePct > highResistance.coherencePct);
  assert.ok(highSync.activeDrones > highResistance.activeDrones);
  assert.ok(highSync.latencyMs < highResistance.latencyMs);
});

test('applyTacticalDelta clamps assimilation and adaptation bounds and advances cycleCount', () => {
  const initial = createInitialSimulationState('q_who');
  const updated = applyTacticalDelta(
    initial,
    {
      assimilationDelta: 200,
      adaptationDelta: 200,
      frequencyShiftHz: 35.5,
      threatClass: 'Priority',
      directiveLabel: 'Target primary hull.',
    },
    {
      eraId: 'q_who',
      vinculumSync: 90,
      adaptiveFrequencyHz: initial.activeFrequencyHz,
      speciesResistance: 15,
    }
  );

  assert.equal(updated.assimilationProgress, 100);
  assert.equal(updated.adaptationLevel, 100);
  assert.equal(updated.phase, 'Perfection');
  assert.equal(updated.cycleCount, initial.cycleCount + 1);
  assert.equal(updated.lastDirective, 'Target primary hull.');
});

test('selectCompilationPreset loads the requested era clip and baseline telemetry', () => {
  const { preset, nextState, nextParams } = selectCompilationPreset('scorpion', {
    eraId: 'q_who',
    vinculumSync: 82,
    adaptiveFrequencyHz: 244.6,
    speciesResistance: 30,
  });

  assert.equal(preset.eraId, 'scorpion');
  assert.equal(nextState.threatClass, 'Incompatible');
  assert.equal(nextState.phase, 'Adapting');
  assert.equal(nextParams.adaptiveFrequencyHz, preset.baselineFrequencyHz);
  assert.equal(formatFrequencyHz(nextState.activeFrequencyHz), '519.4 Hz');
});
