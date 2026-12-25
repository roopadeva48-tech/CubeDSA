import { ChevronRight, Code2 } from 'lucide-react';
import { AlgorithmMetadata, AlgorithmStep } from '../../types/dsa';

interface RightInspectorProps {
  glassClass: string;
  metadata: AlgorithmMetadata;
  step: AlgorithmStep | null;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export function RightInspector({
  glassClass,
  metadata,
  step,
  collapsed,
  onToggleCollapse,
}: RightInspectorProps) {
  if (collapsed) {
    return (
      <button
        type="button"
        onClick={onToggleCollapse}
        className={`pointer-events-auto inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-medium text-[#EAE0CE] hover:text-white transition-colors shadow-xl cursor-pointer ${glassClass}`}
      >
        <Code2 className="h-4 w-4 text-[#EAE0CE]" />
        Inspector
      </button>
    );
  }

  const telemetry = step?.telemetry;

  return (
    <aside
      className={`pointer-events-auto flex max-h-[calc(100vh-148px)] w-[316px] flex-col rounded-2xl p-4 shadow-2xl ${glassClass}`}
      aria-label="Live telemetry and synced pseudocode"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#8C7D6D]/25">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-[#F2EAE0] truncate">
            {metadata.name}
          </h2>
          <div className="mt-0.5 flex items-center gap-1.5 text-[11px] font-mono text-[#B5A798]">
            <span>Time {metadata.timeComplexity}</span>
            <span aria-hidden="true" className="text-[#8C7D6D]">
              ·
            </span>
            <span>Space {metadata.spaceComplexity}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={onToggleCollapse}
          title="Collapse Inspector"
          className="rounded-lg p-1.5 text-[#B5A798] hover:bg-[#381B21] hover:text-[#F2EAE0] transition-colors cursor-pointer shrink-0"
          aria-label="Collapse Inspector"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Live Telemetry Metrics */}
      <div className="grid grid-cols-3 gap-2 py-3 border-b border-[#8C7D6D]/25">
        <div>
          <div className="text-[11px] text-[#B5A798]">Visited</div>
          <div className="mt-0.5 font-mono text-base font-semibold text-[#38BDF8] tabular-nums">
            {telemetry?.visitedCount ?? 0}
          </div>
        </div>
        <div>
          <div className="text-[11px] text-[#B5A798]">Frontier</div>
          <div className="mt-0.5 font-mono text-base font-semibold text-[#C4B5FD] tabular-nums">
            {telemetry?.frontierCount ?? 0}
          </div>
        </div>
        <div>
          <div className="text-[11px] text-[#B5A798]">Outcome</div>
          <div className="mt-0.5 font-mono text-sm font-semibold text-[#EAE0CE] tabular-nums truncate">
            {telemetry?.pathCost ?? '—'}
          </div>
        </div>
      </div>

      {/* Optional secondary readout (Pruned count / Sorted sequence) */}
      {telemetry?.secondaryLabel && (
        <div className="flex items-center justify-between gap-3 py-2.5 border-b border-[#8C7D6D]/25 text-xs">
          <span className="text-[#B5A798] shrink-0">
            {telemetry.secondaryLabel}
          </span>
          <span className="font-mono font-medium text-[#F2EAE0] tabular-nums truncate">
            {telemetry.secondaryValue}
          </span>
        </div>
      )}

      {/* Synced Pseudocode Viewer */}
      <div className="mt-3 flex min-h-0 flex-1 flex-col">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-medium text-[#EAE0CE]">Synced Pseudocode</span>
          <span className="font-mono text-[11px] text-[#B5A798] tabular-nums">
            Line {step?.activeLine ?? 1}
          </span>
        </div>

        <div className="hud-scroll flex-1 overflow-y-auto rounded-xl bg-[#1D0C10]/80 p-2.5 border border-[#8C7D6D]/20 font-mono text-[11.5px] leading-[1.65]">
          {metadata.pseudocode.map((line, idx) => {
            const lineNumber = idx + 1;
            const isActive = step?.activeLine === lineNumber;
            return (
              <div
                key={lineNumber}
                className={`flex items-start gap-2.5 rounded-md px-2 py-0.5 transition-colors duration-150 ${
                  isActive
                    ? 'bg-[#8C7D6D]/28 text-[#F2EAE0] font-medium'
                    : 'text-[#B5A798]'
                }`}
              >
                <span
                  className={`w-4 shrink-0 select-none text-right tabular-nums ${
                    isActive ? 'text-[#EAE0CE]' : 'text-[#8C7D6D]'
                  }`}
                >
                  {lineNumber}
                </span>
                <span className="whitespace-pre break-words">{line}</span>
              </div>
            );
          })}
        </div>

        <p className="mt-2.5 text-[11.5px] leading-relaxed text-[#B5A798]">
          {metadata.description}
        </p>
      </div>
    </aside>
  );
}
