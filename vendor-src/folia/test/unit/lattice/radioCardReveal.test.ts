import { describe, expect, it } from 'vitest';
import { nextRadioRevealStage, radioRevealDelayMs } from '@/components/app/lattice/radio/radioCardReveal';

describe('radio card reveal stages', () => {
    it('holds the masked back before flipping, then settles', () => {
        expect(radioRevealDelayMs('back')).toBe(950);
        expect(nextRadioRevealStage('back', false)).toBe('flip');
        expect(radioRevealDelayMs('flip')).toBe(550);
        expect(nextRadioRevealStage('flip', false)).toBe('done');
    });

    it('settles immediately when reduced motion is enabled', () => {
        expect(nextRadioRevealStage('back', true)).toBe('done');
        expect(nextRadioRevealStage('flip', true)).toBe('done');
    });
});
