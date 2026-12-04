import type { MotionValue } from 'framer-motion';
import { TrackMomentButton, TrackMomentMarkers } from './LocalTrackMoments';

// src/mineradio/local/LocalProgressExtensions.tsx
// The embedded ProgressBar's optional slots are backed by the host.
type ProgressContext = {
    currentTime: MotionValue<number>;
    duration: number;
    onSeek: (seconds: number) => void;
    disabled: boolean;
    colors: { fill: string; track: string; text: string };
};
export const useFoliumProgressContext = (context: ProgressContext): ProgressContext => context;
export const FoliumControlButtonSlot = ({ slot, ctx }: { slot: string; ctx: ProgressContext; collapsed?: boolean }) =>
    slot === 'progress.trailing' && !ctx.disabled ? <TrackMomentButton /> : null;
export const FoliumProgressLayers = ({ ctx }: { ctx: ProgressContext }) =>
    ctx.disabled ? null : <TrackMomentMarkers duration={ctx.duration} />;
