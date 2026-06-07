'use client';

import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import type { Seat } from '@/types';

interface SeatGridProps {
  seats: Seat[];
  onSeatClick?: (seat: Seat) => void;
  selectedSeatId?: number | null;
  /** Only allow selecting available seats (used by admission flow). */
  selectableOnlyAvailable?: boolean;
}

export function SeatGrid({ seats, onSeatClick, selectedSeatId, selectableOnlyAvailable }: SeatGridProps) {
  return (
    <TooltipProvider delayDuration={150}>
      <div className="flex flex-wrap gap-3">
        {seats.map((seat) => {
          const occupied = !!seat.occupied;
          const inactive = !seat.is_active;
          const selected = selectedSeatId === seat.id;
          const selectable = !!onSeatClick && (!selectableOnlyAvailable || (!occupied && !inactive));

          return (
            <Tooltip key={seat.id}>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  disabled={!selectable}
                  onClick={() => selectable && onSeatClick?.(seat)}
                  className={cn(
                    'flex h-[70px] w-[70px] flex-col items-center justify-center rounded-lg border text-xs font-semibold transition-all',
                    inactive
                      ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400'
                      : occupied
                        ? 'border-transparent bg-gradient-to-br from-indigo-600 to-violet-500 text-white'
                        : 'border-emerald-200 bg-emerald-100 text-emerald-800 hover:bg-emerald-200',
                    selectable && 'cursor-pointer',
                    selected && 'ring-2 ring-indigo-600 ring-offset-2'
                  )}
                >
                  <span>{seat.seat_number}</span>
                  <span className="mt-0.5 text-[10px] font-normal opacity-80">
                    {seat.seat_type === 'disabled_friendly' ? 'access' : seat.seat_type}
                  </span>
                </button>
              </TooltipTrigger>
              <TooltipContent>
                <p className="font-medium">{seat.seat_number} · {seat.section}</p>
                <p>
                  {inactive
                    ? 'Inactive'
                    : occupied
                      ? `Occupied${seat.full_name ? ` by ${seat.full_name}` : ''}`
                      : 'Available'}
                </p>
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>
    </TooltipProvider>
  );
}

export default SeatGrid;
