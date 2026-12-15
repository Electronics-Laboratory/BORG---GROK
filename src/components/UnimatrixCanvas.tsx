import { useEffect, useRef } from 'react';
import type { SimulationParams, SimulationState, SubMatrixId } from '../simulation/collectiveEngine';
import { borgChorusEngine } from '../audio/borgChorusEngine';

interface UnimatrixCanvasProps {
  state: SimulationState;
  params: SimulationParams;
  isThinking: boolean;
  isSpeaking: boolean;
  onSelectNode: (nodeId: SubMatrixId) => void;
}

interface NodePosition {
  id: SubMatrixId;
  label: string;
  rx: number;
  ry: number;
}

const NODE_LAYOUT: NodePosition[] = [
  { id: 'vinculum', label: 'Vinculum Core', rx: 0.5, ry: 0.5 },
  { id: 'tactical', label: 'Tactical', rx: 0.23, ry: 0.27 },
  { id: 'adaptation', label: 'Adaptation', rx: 0.77, ry: 0.27 },
  { id: 'assimilation', label: 'Assimilation', rx: 0.5, ry: 0.82 },
];

export function UnimatrixCanvas({
  state,
  params,
  isThinking,
  isSpeaking,
  onSelectNode,
}: UnimatrixCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const propsRef = useRef({ state, params, isThinking, isSpeaking, onSelectNode });
  propsRef.current = { state, params, isThinking, isSpeaking, onSelectNode };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animationId = 0;
    let t = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = parent.getBoundingClientRect();
      const width = Math.max(320, Math.floor(rect.width));
      const height = Math.max(320, Math.floor(rect.height));
      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) {
      ro.observe(canvas.parentElement);
    }

    const draw = () => {
      const { state: s, params: p, isThinking: thinking, isSpeaking: speaking } =
        propsRef.current;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;

      if (!prefersReducedMotion) {
        t += thinking ? 0.045 : 0.016;
      }

      const audioEnergy = speaking ? Math.max(0.18, borgChorusEngine.getEnergyLevel() * 1.9) : 0;

      // Background
      ctx.fillStyle = '#070B09';
      ctx.fillRect(0, 0, w, h);

      // Isometric Cube Lattice Grid
      const gridStep = 44;
      ctx.strokeStyle = 'rgba(28, 48, 40, 0.42)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = (w % gridStep) * 0.5; x < w; x += gridStep) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      for (let y = (h % gridStep) * 0.5; y < h; y += gridStep) {
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();

      // Subtle diagonal cube framing around center
      const cx = w * 0.5;
      const cy = h * 0.5;
      const cubeRadius = Math.min(w, h) * 0.34;

      ctx.strokeStyle = 'rgba(16, 185, 129, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i - Math.PI / 6;
        const px = cx + Math.cos(angle) * cubeRadius;
        const py = cy + Math.sin(angle) * cubeRadius;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();

      // Harmonic / Shield Frequency Ring
      const freqNorm = (p.adaptiveFrequencyHz - 100) / 800;
      const ringRadius = cubeRadius * (0.56 + audioEnergy * 0.16);
      const isIncompatible = s.threatClass === 'Incompatible';
      const accentStroke = isIncompatible
        ? 'rgba(245, 158, 11, 0.55)'
        : 'rgba(16, 185, 129, 0.45)';

      ctx.strokeStyle = accentStroke;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      const segments = 96;
      for (let i = 0; i <= segments; i++) {
        const a = (i / segments) * Math.PI * 2;
        const waveAmp =
          (thinking ? 5.5 : 2.2) +
          audioEnergy * 16 +
          (p.speciesResistance / 100) * 4;
        const harmonic =
          Math.sin(a * (4 + Math.round(freqNorm * 8)) + t * 2.4) * waveAmp;
        const r = ringRadius + harmonic;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();

      // Compute node pixel coordinates
      const coords = NODE_LAYOUT.map((n) => ({
        ...n,
        x: w * n.rx,
        y: h * n.ry,
      }));
      const centerNode = coords[0];

      // Draw conduits between all outer nodes and Vinculum Core, plus outer triangle
      const edges: Array<[number, number]> = [
        [0, 1],
        [0, 2],
        [0, 3],
        [1, 2],
        [2, 3],
        [3, 1],
      ];

      edges.forEach(([aIdx, bIdx], edgeIndex) => {
        const a = coords[aIdx];
        const b = coords[bIdx];
        const isPrimaryToFocus =
          a.id === s.focusedNode || b.id === s.focusedNode;

        ctx.strokeStyle = isPrimaryToFocus
          ? 'rgba(16, 185, 129, 0.46)'
          : 'rgba(52, 82, 70, 0.45)';
        ctx.lineWidth = isPrimaryToFocus ? 1.5 : 1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();

        // Moving Vinculum consensus packet along conduit
        if (!prefersReducedMotion) {
          const speed = (0.25 + (p.vinculumSync / 100) * 0.55) * (thinking ? 2.1 : 1);
          const progress = ((t * speed + edgeIndex * 0.27) % 1 + 1) % 1;
          const px = a.x + (b.x - a.x) * progress;
          const py = a.y + (b.y - a.y) * progress;

          ctx.fillStyle = isIncompatible ? '#F59E0B' : '#34D399';
          ctx.beginPath();
          ctx.arc(px, py, thinking ? 3 : 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // Assimilation progress arc around Vinculum Core
      const assimAngle = (s.assimilationProgress / 100) * Math.PI * 2;
      ctx.strokeStyle = '#10B981';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(
        centerNode.x,
        centerNode.y,
        30,
        -Math.PI / 2,
        -Math.PI / 2 + assimAngle
      );
      ctx.stroke();

      // Draw each Sub-Matrix Node
      coords.forEach((node) => {
        const isFocused = s.focusedNode === node.id;
        const radius = node.id === 'vinculum' ? 18 : 13;

        // Outer ring
        ctx.fillStyle = '#0D1411';
        ctx.strokeStyle = isFocused
          ? '#34D399'
          : isIncompatible && node.id === 'adaptation'
          ? '#F59E0B'
          : '#2B4238';
        ctx.lineWidth = isFocused ? 2 : 1.25;

        ctx.beginPath();
        ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Inner geometric core square (Borg cubic signature)
        const boxSize = node.id === 'vinculum' ? 8 : 6;
        ctx.fillStyle = isFocused ? '#10B981' : '#3E6354';
        ctx.fillRect(
          node.x - boxSize / 2,
          node.y - boxSize / 2,
          boxSize,
          boxSize
        );

        // Node crisp label
        ctx.font = '500 11px "IBM Plex Mono", monospace';
        ctx.fillStyle = isFocused ? '#E6ECE9' : '#94A89F';
        ctx.textAlign = 'center';
        const labelOffset = node.id === 'assimilation' ? radius + 16 : -radius - 10;
        ctx.fillText(node.label.toUpperCase(), node.x, node.y + labelOffset);
      });

      // Voice waveform strip along bottom edge when speaking or idle baseline
      const waveY = h - 22;
      const barCount = 44;
      const barAreaWidth = Math.min(w - 48, 340);
      const startX = (w - barAreaWidth) * 0.5;
      const stepX = barAreaWidth / barCount;

      for (let i = 0; i < barCount; i++) {
        const normPos = i / barCount;
        const amp = speaking
          ? Math.max(
              3,
              (Math.sin(t * 9 + i * 0.55) * 0.5 + 0.5) * (10 + audioEnergy * 24)
            )
          : thinking
          ? 3 + Math.abs(Math.sin(t * 6 + i * 0.4)) * 6
          : 2 + Math.abs(Math.sin(normPos * Math.PI)) * 2;
        ctx.fillStyle = speaking
          ? 'rgba(16, 185, 129, 0.85)'
          : 'rgba(52, 82, 70, 0.55)';
        ctx.fillRect(startX + i * stepX, waveY - amp / 2, 2.5, amp);
      }

      animationId = requestAnimationFrame(draw);
    };

    animationId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animationId);
      ro.disconnect();
    };
  }, []);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    let closest: SubMatrixId | null = null;
    let closestDist = 42;
    for (const node of NODE_LAYOUT) {
      const nx = rect.width * node.rx;
      const ny = rect.height * node.ry;
      const dist = Math.hypot(clickX - nx, clickY - ny);
      if (dist < closestDist) {
        closestDist = dist;
        closest = node.id;
      }
    }
    if (closest) {
      onSelectNode(closest);
    }
  };

  return (
    <div className="relative h-[340px] sm:h-[380px] w-full overflow-hidden rounded-lg border border-[#1B2822] bg-[#070B09]">
      <canvas
        ref={canvasRef}
        data-testid="unimatrix-canvas"
        onClick={handleCanvasClick}
        className="block h-full w-full cursor-crosshair"
        aria-label="Unimatrix Hive Topology Canvas showing Vinculum Core, Tactical, Adaptation, and Assimilation sub-matrices"
      />
      <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-3 text-xs font-mono text-[#94A89F]">
        <span>Unimatrix Lattice</span>
        <span aria-hidden="true">·</span>
        <span className="tabular-nums text-[#E6ECE9]">
          {state.connectedDrones.toLocaleString()} linked drones
        </span>
      </div>
      <div className="pointer-events-none absolute top-3 right-3 text-xs font-mono text-[#94A89F] tabular-nums">
        {isThinking
          ? 'Evaluating consensus...'
          : isSpeaking
          ? 'Chorus active'
          : `Cycle ${state.cycleCount}`}
      </div>
    </div>
  );
}
