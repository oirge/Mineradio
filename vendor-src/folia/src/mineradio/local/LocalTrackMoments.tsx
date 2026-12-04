import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Bookmark } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { requestHost, type HostState, type HostTrackMoments } from '../client';
import { formatTime } from './formatTime';
import type { LocalCommand } from './useLibraryPage';
import './localTrackMoments.css';

const TrackMomentsContext = createContext<{ trackId: string; moments: HostTrackMoments | null; command: LocalCommand } | null>(null);

export function LocalTrackMoments({ children, active, state, command }: {
    children: ReactNode; active: boolean; state: HostState | null; command: LocalCommand;
}) {
    const revision = state?.momentRevision;
    const trackId = active && typeof revision === 'number' ? state?.currentTrack?.id ?? '' : '';
    const [moments, setMoments] = useState<HostTrackMoments | null>(null);
    useEffect(() => {
        if (!trackId) return;
        let activeRequest = true;
        void requestHost<HostTrackMoments | null>('getTrackMoments', { trackId }).then(value => {
            if (activeRequest && value?.trackId === trackId && value.revision === revision) setMoments(value);
        }).catch(() => {});
        return () => { activeRequest = false; };
    }, [trackId, revision]);
    const value = useMemo(() => trackId ? { trackId, command, moments: moments?.trackId === trackId ? moments : null } : null,
        [trackId, command, moments]);
    return <TrackMomentsContext.Provider value={value}>{children}</TrackMomentsContext.Provider>;
}

export function TrackMomentButton() {
    const context = useContext(TrackMomentsContext);
    const { t } = useTranslation('localPlayer');
    if (!context) return null;
    return <button type="button" className="local-moments-trigger" aria-label={t('trackMoments')} title={t('trackMoments')}
        data-testid="local-open-moments" onPointerDown={event => event.stopPropagation()}
        onClick={event => { event.stopPropagation(); void context.command('openTrackMoments', { trackId: context.trackId }).catch(() => {}); }}>
        <Bookmark size={15} aria-hidden />
    </button>;
}

export function TrackMomentMarkers({ duration }: { duration: number }) {
    const context = useContext(TrackMomentsContext);
    if (!context?.moments?.items.length || !Number.isFinite(duration) || duration <= 0) return null;
    return <div className="local-moment-markers">
        {context.moments.items.filter(moment => moment.at <= duration).map(moment => {
            const title = formatTime(moment.at) + (moment.text ? ' · ' + moment.text : '');
            return <button key={moment.id} type="button" className="local-moment-marker" aria-label={title} title={title}
                style={{ left: `${moment.at / duration * 100}%` }} onPointerDown={event => event.stopPropagation()}
                onClick={event => {
                    event.stopPropagation();
                    void context.command('seekTrackMoment', { trackId: context.trackId, id: moment.id }).catch(() => {});
                }} />;
        })}
    </div>;
}
