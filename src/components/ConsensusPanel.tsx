import {
  SUB_MATRIX_NODES,
  type NodeConsensus,
  type SubMatrixId,
} from '../simulation/collectiveEngine';

interface ConsensusPanelProps {
  focusedNode: SubMatrixId;
  consensus: NodeConsensus[];
  onSelectNode: (nodeId: SubMatrixId) => void;
}

export function ConsensusPanel({
  focusedNode,
  consensus,
  onSelectNode,
}: ConsensusPanelProps) {
  return (
    <section
      id="sub-matrices"
      aria-label="Sub-Matrix Consensus Breakdown"
      className="rounded-lg border border-[#1B2822] bg-[#0D1310] p-4"
    >
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="font-display text-base font-semibold text-[#E6ECE9]">
          Hive Consensus Breakdown
        </h2>
        <span className="font-mono text-xs text-[#94A89F]">
          4 Sub-Matrices
        </span>
      </div>
      <p className="mt-0.5 text-xs text-[#94A89F]">
        Select a matrix node on the lattice or below to inspect how the Collective weights its unified response.
      </p>

      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {(['vinculum', 'tactical', 'adaptation', 'assimilation'] as SubMatrixId[]).map(
          (nodeId) => {
            const meta = SUB_MATRIX_NODES[nodeId];
            const entry = consensus.find((c) => c.node === nodeId);
            const weight = entry?.weight ?? 0.8;
            const pct = Math.round(weight * 100);
            const isSelected = focusedNode === nodeId;

            return (
              <button
                key={nodeId}
                type="button"
                onClick={() => onSelectNode(nodeId)}
                aria-pressed={isSelected}
                className={`flex flex-col justify-between rounded-md border p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-[#10B981] ${
                  isSelected
                    ? 'border-[#10B981] bg-[#11221B]'
                    : 'border-[#1B2822] bg-[#090E0C] hover:border-[#2C4238]'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#E6ECE9]">
                    {meta.title}
                  </span>
                  <span className="font-mono text-xs text-emerald-400 tabular-nums">
                    {pct}%
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#B2C2BA]">
                  {entry?.directive ?? meta.role}
                </p>
                <div className="mt-2.5 h-1 w-full overflow-hidden rounded-sm bg-[#18241F]">
                  <div
                    className="h-full bg-[#10B981] transition-all duration-200"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="mt-1.5 text-[11px] font-mono text-[#788D84]">
                  {meta.sectorCode}
                </div>
              </button>
            );
          }
        )}
      </div>
    </section>
  );
}
