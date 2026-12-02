import React from 'react';

interface AdPlacementSlotProps {
  label?: string;
  slotId?: string;
}

/**
 * Clean AdSense-compliant placement rendered strictly outside private reports and dashboard views.
 */
export const AdPlacementSlot: React.FC<AdPlacementSlotProps> = ({
  label = 'Sponsored Financial Education Slot',
  slotId = 'bw-advisor-slot',
}) => {
  return (
    <aside
      aria-label={label}
      data-ad-slot={slotId}
      className="no-print my-6 rounded-xl border border-dashed border-hairline bg-surface px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-mutedInk"
    >
      <div className="flex items-center gap-2">
        <span className="px-1.5 py-0.5 rounded bg-canvas border border-hairline text-gold font-mono text-[10px] font-bold uppercase tracking-wider">
          Sponsor
        </span>
        <span>{label} · Google AdSense publisher ID ca-pub-2776727085751679</span>
      </div>
      <span className="text-[11px] text-mutedInk">
        Zero ads shown inside personal My Wealth Plan reports
      </span>
    </aside>
  );
};
