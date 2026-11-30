import { findLatestActiveLineIndex } from '../../../../utils/appPlaybackHelpers';
import { getLineRenderEndTime } from '../../../../utils/lyrics/renderHints';
import { getRecentCompletedLine, getUpcomingLine } from '../../../visualizer/runtime';
import { buildMonetVisibleLineEntries } from '../../../visualizer/monet/monetLyricsModel';
import type { Line, Word } from '../../../../types';

// src/components/app/lattice/lyrics/latticeLyricTimeline.ts
const sameTimedText = (a: Word, b: Word) =>
    a.text === b.text && a.startTime === b.startTime && a.endTime === b.endTime;

const sameWord = (a: Word, b: Word) => a === b || (
    sameTimedText(a, b)
    && (a.syllables === b.syllables || ((a.syllables?.length ?? 0) === (b.syllables?.length ?? 0)
        && (a.syllables?.every((syllable, index) => sameTimedText(syllable, b.syllables![index])) ?? true)))
);

/** The host can send a fresh copy of every original word when only a subtitle was added. */
export function hasSameLatticeLyricSource(previous: Line[], next: Line[]) {
    return previous === next || (previous.length === next.length && previous.every((line, index) => {
        const other = next[index];
        return line === other || (line.id === other.id && line.fullText === other.fullText
            && line.startTime === other.startTime && line.endTime === other.endTime
            && line.renderHints?.renderEndTime === other.renderHints?.renderEndTime
            && Boolean(line.isChorus) === Boolean(other.isChorus)
            && (line.words === other.words || (line.words.length === other.words.length
                && line.words.every((word, wordIndex) => sameWord(word, other.words[wordIndex])))));
    }));
}

/** Reuses the playback resolver only at boundaries or seeks, not once per animation frame. */
export function createLatticeTimeline(lines: Line[]) {
    const boundaries = [...new Set(lines.flatMap(line => [line.startTime, line.endTime, getLineRenderEndTime(line)]))].sort((a, b) => a - b);
    let previousStamp = -1;
    let entries: ReturnType<typeof buildMonetVisibleLineEntries> = [];
    return (time: number) => {
        let low = 0, high = boundaries.length;
        while (low < high) {
            const mid = (low + high) >>> 1;
            if (boundaries[mid] <= time) low = mid + 1; else high = mid;
        }
        const stamp = low * 2 + (boundaries[low - 1] === time ? 1 : 0);
        if (stamp !== previousStamp) {
            previousStamp = stamp;
            const currentLineIndex = findLatestActiveLineIndex(lines, time);
            entries = buildMonetVisibleLineEntries({ lines, currentLineIndex, currentTime: time,
                activeLine: lines[currentLineIndex] ?? null,
                recentCompletedLine: getRecentCompletedLine({ lines, currentLineIndex, currentTime: time, getLineEndTime: getLineRenderEndTime }),
                upcomingLine: getUpcomingLine(lines, currentLineIndex, time), before: 1, after: 1 });
        }
        return entries;
    };
}

/** Small fixed substeps keep Monet's spring stable even when a frame arrives late. */
export function stepLatticeSpring(value: number, velocity: number, target: number, delta: number,
    spring: { stiffness: number; damping: number; mass: number }) {
    const steps = Math.max(1, Math.ceil(delta * 120));
    const dt = delta / steps;
    for (let i = 0; i < steps; i++) {
        velocity += ((target - value) * spring.stiffness - velocity * spring.damping) / spring.mass * dt;
        value += velocity * dt;
    }
    const settled = Math.abs(value - target) < 0.01 && Math.abs(velocity) < 0.01;
    return { value: settled ? target : value, velocity: settled ? 0 : velocity, settled };
}
