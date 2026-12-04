export type RadioRevealStage = 'back' | 'flip' | 'done';

export const RADIO_BACK_REVEAL_MS = 950;
export const RADIO_FLIP_MS = 550;

export const nextRadioRevealStage = (stage: RadioRevealStage, reducedMotion: boolean): RadioRevealStage => {
    if (reducedMotion || stage === 'flip') return 'done';
    return stage === 'back' ? 'flip' : 'done';
};

export const radioRevealDelayMs = (stage: RadioRevealStage): number => (
    stage === 'back' ? RADIO_BACK_REVEAL_MS : RADIO_FLIP_MS
);
