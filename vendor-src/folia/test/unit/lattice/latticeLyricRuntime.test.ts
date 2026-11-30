import { afterEach, expect, it, vi } from 'vitest';
import { motionValue } from 'framer-motion';
import { createLatticeLyricRuntime } from '../../../src/components/app/lattice/lyrics/createLatticeLyricRuntime';
import { createLatticeLineView } from '../../../src/components/app/lattice/lyrics/latticeLyricScene';
import type { LatticeLyricInput } from '../../../src/components/app/lattice/lyrics/types';
import { DEFAULT_THEME } from '../../../src/services/baseThemes';

// test/unit/lattice/latticeLyricRuntime.test.ts
class FakeContainer {
    alpha = 0;
    pivot = { x: 0 };
    position = { set: vi.fn() };
    scale = { set: vi.fn() };
    addChild() {}
}

vi.mock('../../../src/components/visualizer/pixi/loadPixi', () => ({
    loadPixi: async () => ({
        Application: class {
            canvas = { setAttribute() {} };
            renderer = { resolution: 1, resize() {} };
            stage = new FakeContainer();
            init() {}
            render() {}
            destroy() {}
        },
        Container: FakeContainer,
        Rectangle: class {},
    }),
}));
vi.mock('../../../src/components/app/lattice/lyrics/latticeLyricRaster', () => ({
    createLatticeRaster: () => ({ measure: (text: string) => ({ width: text.length * 10, height: 20 }) }),
}));
vi.mock('../../../src/components/app/lattice/lyrics/latticeLyricFilters', () => ({
    createLatticeEdgeFilter: () => ({ filter: { destroy() {} } }),
}));
vi.mock('../../../src/components/app/lattice/lyrics/latticeLyricScene', () => ({
    createLatticeLineView: vi.fn((...[, , , entry, layout]: Parameters<typeof createLatticeLineView>) => ({
        entry, layout, container: new FakeContainer(), blur: { strength: 0 }, update: vi.fn(), destroy: vi.fn(),
    })),
}));

afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
});

async function startRuntime() {
    let callback: FrameRequestCallback | undefined;
    let frameTime = 0;
    vi.stubGlobal('window', { devicePixelRatio: 1 });
    vi.stubGlobal('requestAnimationFrame', (next: FrameRequestCallback) => { callback = next; return 1; });
    vi.stubGlobal('cancelAnimationFrame', () => { callback = undefined; });
    const advanceFrame = () => {
        const next = callback;
        callback = undefined;
        next?.(frameTime += 1000 / 60);
    };
    const input: LatticeLyricInput = {
        songKey: 'song',
        currentTime: motionValue(3),
        currentLineIndex: 0,
        lines: [{ id: 'song:0', fullText: 'Hold on', startTime: 1, endTime: 7, words: [
            { text: 'Hold', startTime: 1, endTime: 4 },
            { text: 'on', startTime: 4, endTime: 7 },
        ] }],
        theme: DEFAULT_THEME,
        showSubtitleTranslation: true,
        reducedMotion: false,
        keywordColoringEnabled: false,
        fontsEpoch: 0,
    };
    const onError = vi.fn();
    const host = { appendChild() {} } as unknown as HTMLElement;
    const runtime = (await createLatticeLyricRuntime(host, input, new AbortController().signal, onError))!;
    runtime.resize(900, 700, 1);
    const currentView = (): ReturnType<typeof createLatticeLineView> => {
        expect(onError).not.toHaveBeenCalled();
        const result = vi.mocked(createLatticeLineView).mock.results.at(-1);
        if (result?.type !== 'return') throw new Error('Expected the frame to create a lyric view');
        return result.value;
    };
    return { runtime, input, advanceFrame, currentView };
}

it('keeps the timed original fully visible when a cloned lyric snapshot adds or switches subtitles', async () => {
    const { runtime, input, advanceFrame, currentView } = await startRuntime();
    try {
        for (let i = 0; i < 40; i++) advanceFrame();
        const original = currentView();
        expect(original.container.alpha).toBe(1);
        expect(original.blur.strength).toBe(0);

        const translated = { ...input, lines: structuredClone(input.lines) };
        translated.lines[0].translation = 'Translation';
        translated.lines[0].romanization = 'Romanization';
        runtime.update(translated);
        advanceFrame();
        const withTranslation = currentView();
        expect(withTranslation.layout.pieces.find(piece => piece.translation)?.text).toBe('Translation');
        expect(withTranslation.layout.pieces.filter(piece => !piece.translation)).toEqual(original.layout.pieces);
        expect(withTranslation.container.alpha).toBe(1);
        expect(withTranslation.blur.strength).toBe(0);
        expect(withTranslation.update).toHaveBeenLastCalledWith(3, 'active', 0.34, 700, expect.any(Number), expect.any(Number), false);
        expect(vi.mocked(withTranslation.update).mock.lastCall![5]).toBeCloseTo(vi.mocked(original.update).mock.lastCall![5]);

        runtime.update({ ...translated, subtitleContentMode: 'romanization' });
        advanceFrame();
        const withRomanization = currentView();
        expect(withRomanization.layout.pieces.find(piece => piece.translation)?.text).toBe('Romanization');
        expect(withRomanization.container.alpha).toBe(1);
        expect(withRomanization.blur.strength).toBe(0);

        runtime.update({ ...translated, hideTranslationSubtitle: true });
        advanceFrame();
        const withoutSubtitle = currentView();
        expect(withoutSubtitle.layout.pieces.some(piece => piece.translation)).toBe(false);
        expect(withoutSubtitle.container.alpha).toBe(1);
        expect(withoutSubtitle.blur.strength).toBe(0);
    } finally { runtime.destroy(); }
});

it('still starts a new original animation when timing changes with the same lyric text', async () => {
    const { runtime, input, advanceFrame, currentView } = await startRuntime();
    try {
        for (let i = 0; i < 40; i++) advanceFrame();
        expect(currentView().container.alpha).toBe(1);
        const retimed = { ...input, lines: structuredClone(input.lines) };
        retimed.lines[0].words[0].endTime = 5;
        runtime.update(retimed);
        advanceFrame();
        const current = currentView();
        expect(current.layout.pieces.find(piece => piece.token.timed)?.token.endTime).toBe(5);
        expect(current.container.alpha).toBeLessThan(0.9);
        expect(current.blur.strength).toBeGreaterThan(0);
    } finally { runtime.destroy(); }
});

it('resizes for subtitle visibility and keeps the last subtitle snapshot across a real seek', async () => {
    const { runtime, input, advanceFrame, currentView } = await startRuntime();
    try {
        runtime.resize(600, 310, 1);
        for (let i = 0; i < 40; i++) advanceFrame();
        const reservedHeight = currentView().layout.textHeight;

        runtime.update({ ...input, hideTranslationSubtitle: true });
        advanceFrame();
        expect(currentView().layout.textHeight).toBeGreaterThan(reservedHeight);
        expect(currentView().container.alpha).toBe(1);

        runtime.update({ ...input, lines: [{ ...input.lines[0], translation: 'Earlier translation' }] });
        runtime.update({ ...input, lines: [{ ...input.lines[0], translation: 'Latest translation' }] });
        input.currentTime.set(2.2);
        advanceFrame();
        const afterSeek = currentView();
        expect(afterSeek.layout.textHeight).toBe(reservedHeight);
        expect(afterSeek.layout.pieces.find(piece => piece.translation)?.text).toBe('Latest translation');
        expect(afterSeek.update).toHaveBeenLastCalledWith(2.2, 'active', 0.34, 310, expect.any(Number), expect.any(Number), false);
        expect(afterSeek.container.alpha).toBeLessThan(0.9);
    } finally { runtime.destroy(); }
});
