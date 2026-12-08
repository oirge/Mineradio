import { useCallback, useEffect, useRef, useState } from 'react';
import { useMotionValueEvent, type MotionValue } from 'framer-motion';
import { ListMusic, Pause, Play, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { HostState } from '../client';
import type { LocalCommand } from './useLibraryPage';
import { formatTime } from './formatTime';
import PlaylistSwitcher from './PlaylistSwitcher';
import LocalControlSlot from './LocalControlSlot';
import { TrackMomentButton, TrackMomentMarkers } from './LocalTrackMoments';

// src/mineradio/local/PlayerControls.tsx
// Transport shares the host's sole audio output; the continuous playhead stays outside React state.
const VOLUME_WHEEL_STEP_STORE_KEY = 'mineradio-volume-wheel-step-v1';
const VOLUME_WHEEL_STEP_DEFAULT = 0.05;
const VOLUME_WHEEL_STEP_MIN = 0.01;
const VOLUME_WHEEL_STEP_MAX = 0.5;

function volumeWheelStep(): number {
    try {
        const step = Number(localStorage.getItem(VOLUME_WHEEL_STEP_STORE_KEY));
        if (!Number.isFinite(step) || step <= 0) return VOLUME_WHEEL_STEP_DEFAULT;
        return Math.max(VOLUME_WHEEL_STEP_MIN, Math.min(VOLUME_WHEEL_STEP_MAX, Math.round(step * 100) / 100));
    } catch {
        return VOLUME_WHEEL_STEP_DEFAULT;
    }
}

interface Props { state: HostState | null; currentTime: MotionValue<number>; command: LocalCommand; onQueue: () => void; onLibrary: () => void; }
export default function PlayerControls({ state, currentTime, command, onQueue, onLibrary }: Props) {
    const { t } = useTranslation('localPlayer');
    const progress = useRef<HTMLInputElement>(null);
    const elapsed = useRef<HTMLSpanElement>(null);
    const volumeControl = useRef<HTMLDivElement>(null);
    const dragging = useRef(false);
    const lastSecond = useRef(-1);
    const pendingVolume = useRef<{ volume: number; command: LocalCommand } | null>(null);
    const latestVolume = useRef(state?.volume ?? 1);
    const volumeRequest = useRef(0);
    const [volumePreview, setVolumePreview] = useState<number | null>(null);
    const displayedVolume = volumePreview ?? state?.volume ?? 1;
    const displayedMute = volumePreview === null ? state?.muted ?? false : volumePreview === 0;
    const duration = Math.max(0, state?.duration || 0);
    const run = (method: string, params?: Record<string, unknown>) => { void command(method, params).catch(() => {}); };
    latestVolume.current = state?.volume ?? 1;
    const commitVolume = useCallback((volume: number) => {
        const next = Math.max(0, Math.min(1, volume));
        const request = ++volumeRequest.current;
        pendingVolume.current = { volume: next, command };
        // Keep the slider and mute icon in sync while the host applies the new gain.
        setVolumePreview(next);
        void command('setVolume', { volume: next })
            .catch(() => {})
            .finally(() => {
                if (request !== volumeRequest.current) return;
                pendingVolume.current = null;
                setVolumePreview(null);
            });
    }, [command]);
    const handleVolumeWheel = useCallback((event: WheelEvent) => {
        if (!event.deltaY) return;
        event.preventDefault();
        const pending = pendingVolume.current;
        const current = pending?.command === command ? pending.volume : latestVolume.current;
        commitVolume(current + (event.deltaY < 0 ? 1 : -1) * volumeWheelStep());
    }, [command, commitVolume]);
    useEffect(() => {
        const element = volumeControl.current;
        if (!element) return;
        element.addEventListener('wheel', handleVolumeWheel, { passive: false });
        return () => element.removeEventListener('wheel', handleVolumeWheel);
    }, [handleVolumeWheel]);
    const syncTime = (seconds: number) => {
        if (!dragging.current && progress.current) progress.current.value = String(seconds);
        const second = Math.floor(seconds);
        if (elapsed.current && second !== lastSecond.current) {
            elapsed.current.textContent = formatTime(seconds); lastSecond.current = second;
        }
    };
    useMotionValueEvent(currentTime, 'change', syncTime);
    useEffect(() => { syncTime(currentTime.get()); }, [duration, currentTime]);
    return <footer className="local-controls" data-testid="local-controls">
        <div className="local-playhead">
            <span ref={elapsed}>00:00</span>
            <div className="local-playhead-track">
                <input ref={progress} data-testid="local-seek" aria-label={t('seek')} type="range" min="0" max={duration || 1} step="0.05" defaultValue="0" disabled={!duration}
                    onPointerDown={(event) => { dragging.current = true; event.currentTarget.setPointerCapture(event.pointerId); }}
                    onPointerUp={(event) => { dragging.current = false; run('seek', { seconds: Number(event.currentTarget.value) }); }}
                    onPointerCancel={() => { dragging.current = false; }}
                    onChange={(event) => { if (!dragging.current) run('seek', { seconds: Number(event.currentTarget.value) }); }} />
                <TrackMomentMarkers duration={duration} />
            </div>
            <span>{formatTime(duration)}</span>
            <TrackMomentButton />
        </div>
        <div className="local-transport">
            <div className="local-transport-side">
                <LocalControlSlot index={0} />
                <LocalControlSlot index={1} />
                <PlaylistSwitcher state={state} command={command} onManage={onLibrary} />
            </div>
            <div className="local-transport-main">
                <button aria-label={t('previous')} title={t('previous')} data-testid="local-previous" onClick={() => run('previous')}><SkipBack size={22} fill="currentColor" /></button>
                <button className="local-play-button" aria-label={t(state?.playing ? 'pause' : 'play')} data-testid="local-toggle-play" onClick={() => run('togglePlay')}>
                    {state?.playing ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" />}
                </button>
                <button aria-label={t('next')} title={t('next')} data-testid="local-next" onClick={() => run('next')}><SkipForward size={22} fill="currentColor" /></button>
            </div>
            <div className="local-transport-side local-volume">
                <div ref={volumeControl} className="local-volume-control" data-testid="local-volume-control">
                    <button aria-label={t('mute')} title={t('mute')} aria-pressed={displayedMute} onClick={() => run('setMuted', { muted: !displayedMute })}>
                        {displayedMute ? <VolumeX size={18} /> : <Volume2 size={18} />}
                    </button>
                    <input data-testid="local-volume" aria-label={t('volume')} type="range" min="0" max="1" step="0.01" value={displayedVolume}
                        onChange={(event) => commitVolume(Number(event.currentTarget.value))} />
                    <span className="local-volume-value" data-testid="local-volume-value">{Math.round(displayedVolume * 100)}%</span>
                </div>
                <button aria-label={t('queue')} title={t('queue')} onClick={onQueue}><ListMusic size={19} /></button>
            </div>
        </div>
    </footer>;
}
