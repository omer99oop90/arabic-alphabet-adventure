import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { App } from '../src/App';
import { LEVEL_BY_ID } from '../src/data/curriculum';
import { createChildProfile } from '../src/engine/storage';
import { MiniGameRouter } from '../src/games/MiniGameRouter';

beforeAll(() => {
  if (typeof window.PointerEvent === 'undefined') {
    class PolyfillPointerEvent extends MouseEvent {
      public pointerId: number;
      constructor(type: string, params: PointerEventInit = {}) {
        super(type, params);
        this.pointerId = params.pointerId ?? 1;
      }
    }
    (window as unknown as { PointerEvent: typeof MouseEvent }).PointerEvent = PolyfillPointerEvent;
  }
  const store = new Map<string, string>();
  Object.defineProperty(window, 'localStorage', {
    configurable: true,
    value: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, String(v)),
      removeItem: (k: string) => store.delete(k),
      clear: () => store.clear(),
    },
  });
  Object.defineProperty(HTMLMediaElement.prototype, 'play', {
    configurable: true,
    value: vi.fn().mockResolvedValue(undefined),
  });
  Object.defineProperty(HTMLMediaElement.prototype, 'pause', {
    configurable: true,
    value: vi.fn(),
  });
});

describe('All 13 Mini-Games & 11 Screens Interactive Rendering', () => {
  it('renders every single one of the 13 mini-game types cleanly without crashing', () => {
    const profile = createChildProfile('t1', 'يوسف', 'fox');
    const representativeLevels = [
      1,  // balloons
      2,  // catcher
      3,  // search
      4,  // listen
      5,  // train
      6,  // flying
      7,  // memory
      11, // dots
      12, // spotDifference
      13, // classify
      26, // assemble
      32, // pictureMatch
      34, // wordBuilder
    ];

    for (const lid of representativeLevels) {
      const level = LEVEL_BY_ID[lid];
      const { unmount } = render(
        <MiniGameRouter
          level={level}
          profile={profile}
          targets={level.targetLetterIds.slice(0, level.roundCount)}
          gentleHints={true}
          onRoundRecorded={vi.fn()}
          onAllRoundsDone={vi.fn()}
          onSpeakPrompt={vi.fn()}
        />
      );
      if (lid === 13) {
        expect(screen.getByTestId('game-classify')).toBeTruthy();
      } else {
        expect(screen.getByTestId(`game-${level.miniGame}`)).toBeTruthy();
      }
      unmount();
    }
  });

  it('shows the rule discovery intro before Level 24 and tests the complete 6-letter non-connecting set', () => {
    const profile = createChildProfile('t24', 'سلمى', 'owl');
    const level24 = LEVEL_BY_ID[24];
    const onRoundRecorded = vi.fn();

    render(
      <MiniGameRouter
        level={level24}
        profile={profile}
        targets={['alif', 'daal']}
        gentleHints={true}
        onRoundRecorded={onRoundRecorded}
        onAllRoundsDone={vi.fn()}
        onSpeakPrompt={vi.fn()}
      />
    );

    const intro = screen.getByTestId('game-classify-intro');
    expect(intro.textContent).toContain('الحروف الستة التي لا تتصل بما بعدها');
    fireEvent.click(screen.getByTestId('btn-start-classify-challenge'));

    const game = screen.getByTestId('game-classify');
    expect(game.textContent).toContain('ا، د، ذ، ر، ز، و');
    fireEvent.click(game.querySelector('button[data-basket-id="non_connects"]')!);

    expect(onRoundRecorded).toHaveBeenCalledWith(
      expect.objectContaining({
        targetLetterId: 'alif',
        correct: true,
      })
    );
  });

  it('prevents false failure when dragging away from the train car and supports all 5 words in PictureMatchGame', () => {
    const profile = createChildProfile('t_drag', 'آدم', 'fox');
    const onRoundRecorded = vi.fn();

    const { unmount } = render(
      <MiniGameRouter
        level={LEVEL_BY_ID[5]}
        profile={profile}
        targets={['daal']}
        gentleHints={true}
        onRoundRecorded={onRoundRecorded}
        onAllRoundsDone={vi.fn()}
        onSpeakPrompt={vi.fn()}
      />
    );

    const crate = screen.getByTestId('game-train').querySelector('button[data-letter-id="daal"]')!;
    fireEvent.pointerDown(crate, { clientX: 100, clientY: 100, pointerId: 1 });
    fireEvent.pointerMove(crate, { clientX: 250, clientY: 250, pointerId: 1 });
    fireEvent.pointerUp(crate, { clientX: 250, clientY: 250, pointerId: 1 });
    expect(onRoundRecorded).not.toHaveBeenCalled();
    unmount();

    render(
      <MiniGameRouter
        level={LEVEL_BY_ID[32]}
        profile={profile}
        targets={LEVEL_BY_ID[32].targetLetterIds}
        gentleHints={true}
        onRoundRecorded={vi.fn()}
        onAllRoundsDone={vi.fn()}
        onSpeakPrompt={vi.fn()}
      />
    );
    expect(screen.getByTestId('game-pictureMatch').querySelectorAll('.match-pic-btn')).toHaveLength(5);
  });

  it('never leaks the target glyph or spelled word in audio-prompted games and preserves clean card UI', () => {
    const profile = createChildProfile('t_nocheat', 'هند', 'butterfly');
    const { unmount } = render(
      <MiniGameRouter
        level={LEVEL_BY_ID[1]}
        profile={profile}
        targets={['alif', 'meem', 'seen']}
        gentleHints={true}
        onRoundRecorded={vi.fn()}
        onAllRoundsDone={vi.fn()}
        onSpeakPrompt={vi.fn()}
      />
    );
    const balloonsEl = screen.getByTestId('game-balloons');
    expect(balloonsEl.querySelector('.target-glyph-badge')).toBeNull();
    expect(balloonsEl.querySelector('.target-glyph-mystery')).toBeTruthy();
    expect(balloonsEl.querySelector('.prompt-text')?.textContent).not.toContain('أَلِف');
    unmount();

    const { unmount: unmountWordBalloons } = render(
      <MiniGameRouter
        level={LEVEL_BY_ID[33]}
        profile={profile}
        targets={['jeem']}
        gentleHints={true}
        onRoundRecorded={vi.fn()}
        onAllRoundsDone={vi.fn()}
        onSpeakPrompt={vi.fn()}
      />
    );
    const wordBalloons = screen.getByTestId('game-balloons');
    expect(wordBalloons.querySelector('.word-corner-label')).toBeNull();
    expect(wordBalloons.querySelector('.prompt-text')?.textContent).not.toContain('جَمَل');
    unmountWordBalloons();

    render(
      <MiniGameRouter
        level={LEVEL_BY_ID[4]}
        profile={profile}
        targets={['jeem']}
        gentleHints={true}
        onRoundRecorded={vi.fn()}
        onAllRoundsDone={vi.fn()}
        onSpeakPrompt={vi.fn()}
      />
    );
    const listenEl = screen.getByTestId('game-listen');
    expect(listenEl.querySelector('.target-glyph-badge')).toBeNull();
    expect(listenEl.querySelectorAll('.shell-card').length).toBeGreaterThanOrEqual(4);
    expect(listenEl.querySelector('.prop-card')).toBeNull();
  });

  it('completes an interactive DotsGame round and validates exact dot count & placement', () => {
    const profile = createChildProfile('t2', 'مريم', 'owl');
    const level11 = LEVEL_BY_ID[11];
    const onRoundRecorded = vi.fn();

    render(
      <MiniGameRouter
        level={level11}
        profile={profile}
        targets={['taa']} // 2 dots above
        gentleHints={true}
        onRoundRecorded={onRoundRecorded}
        onAllRoundsDone={vi.fn()}
        onSpeakPrompt={vi.fn()}
      />
    );

    const aboveZone = screen.getByTestId('dot-zone-above');
    fireEvent.click(aboveZone);
    fireEvent.click(aboveZone);
    fireEvent.click(screen.getByTestId('check-dots-btn'));

    expect(onRoundRecorded).toHaveBeenCalledWith(
      expect.objectContaining({
        targetLetterId: 'taa',
        correct: true,
      })
    );
  });

  it('builds a real connected Arabic word in WordBuilderGame', () => {
    const profile = createChildProfile('t3', 'زيد', 'lion');
    const level36 = LEVEL_BY_ID[36];
    const onRoundRecorded = vi.fn();

    render(
      <MiniGameRouter
        level={{ ...level36, wordIds: ['asad'] }}
        profile={profile}
        targets={['alif', 'seen', 'daal']}
        gentleHints={true}
        onRoundRecorded={onRoundRecorded}
        onAllRoundsDone={vi.fn()}
        onSpeakPrompt={vi.fn()}
      />
    );

    const preview = screen.getByTestId('word-live-preview');
    expect(preview.textContent).toBe('؟');

    const root = screen.getByTestId('game-wordBuilder');
    fireEvent.click(root.querySelector('button[data-letter-id="alif"]')!);
    fireEvent.click(root.querySelector('button[data-letter-id="seen"]')!);
    fireEvent.click(root.querySelector('button[data-letter-id="daal"]')!);

    expect(preview.textContent).toBe('أَسَد');
    expect(onRoundRecorded).toHaveBeenCalledTimes(3);
  });

  it('navigates Splash -> Worlds -> Levels -> Level 1 -> Progress -> Achievements -> Parent Dashboard', () => {
    window.localStorage.clear();
    render(<App />);

    expect(screen.getByTestId('screen-splash')).toBeTruthy();
    fireEvent.click(screen.getByTestId('btn-start-adventure'));
    expect(screen.getByTestId('screen-worlds')).toBeTruthy();

    fireEvent.click(screen.getByTestId('world-card-1'));
    expect(screen.getByTestId('screen-levels')).toBeTruthy();
    expect(screen.getByTestId('level-node-1')).toBeTruthy();

    fireEvent.click(screen.getByTestId('level-node-1'));
    expect(screen.getByTestId('screen-play')).toBeTruthy();
    expect(screen.getByTestId('game-balloons')).toBeTruthy();

    fireEvent.click(screen.getByTestId('btn-exit-level'));
    expect(screen.getByTestId('screen-levels')).toBeTruthy();

    fireEvent.click(screen.getByText('العوالم'));
    fireEvent.click(screen.getByText('الحروف الـ ٢٨'));
    expect(screen.getByTestId('screen-progress')).toBeTruthy();
    fireEvent.click(screen.getByText('رجوع'));

    fireEvent.click(screen.getByText('الأوسمة'));
    expect(screen.getByTestId('screen-achievements')).toBeTruthy();
    fireEvent.click(screen.getByText('رجوع'));

    fireEvent.click(screen.getByText('ولي الأمر'));
    expect(screen.getByTestId('screen-parent-gate')).toBeTruthy();

    fireEvent.change(screen.getByTestId('input-parent-gate'), { target: { value: '7' } });
    fireEvent.click(screen.getByTestId('btn-unlock-parent'));
    expect(screen.getByTestId('screen-parent')).toBeTruthy();
  });
});
