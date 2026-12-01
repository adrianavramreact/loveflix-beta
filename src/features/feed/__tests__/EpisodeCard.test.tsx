import { fireEvent, render, screen } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';

import { EpisodeCard } from '@/features/feed/components/EpisodeCard';
import { strings } from '@/shared/constants/strings';
import { getSeries } from '@/shared/data/catalog';

const series = getSeries('billionaires-secret')!;
const lockedEpisode = series.episodes.find((episode) => !episode.isFree)!;
const focus = jest.spyOn(AccessibilityInfo, 'sendAccessibilityEvent');

async function renderCard({
  onUnlock = jest.fn(),
  onToggleLike = jest.fn(),
  liked = false,
  active = true,
  hiddenFromScreenReader = false,
  screenReady = true,
} = {}) {
  await render(
    <EpisodeCard
      index={lockedEpisode.index - 1}
      episode={lockedEpisode}
      seriesTitle={series.title}
      locked
      liked={liked}
      active={active}
      nearActive
      hiddenFromScreenReader={hiddenFromScreenReader}
      screenReady={screenReady}
      height={800}
      onUnlock={onUnlock}
      onToggleLike={onToggleLike}
      onEnded={jest.fn()}
    />,
  );
  return { onUnlock, onToggleLike };
}

describe('EpisodeCard', () => {
  beforeEach(() => focus.mockClear());

  it('shows the series title', async () => {
    await renderCard();
    expect(screen.getByRole(strings.roles.header, { name: series.title })).toBeTruthy();
  });

  it('keeps a card above the current one rendered but out of the accessibility tree', async () => {
    await renderCard({ active: false, hiddenFromScreenReader: true });
    expect(screen.queryByRole(strings.roles.header, { name: series.title })).toBeNull();
    expect(screen.getByText(series.title, { includeHiddenElements: true })).toBeTruthy();
  });

  it('asks to unlock a locked episode', async () => {
    const { onUnlock } = await renderCard();
    await fireEvent.press(
      screen.getByRole(strings.roles.button, {
        name: strings.feed.a11y.lockedEpisode(lockedEpisode.index),
      }),
    );
    expect(onUnlock).toHaveBeenCalledWith(lockedEpisode.id);
  });

  it('moves screen reader focus to the lock of the card on screen', async () => {
    await renderCard();
    expect(focus).toHaveBeenCalledWith(
      expect.objectContaining({
        props: expect.objectContaining({
          accessibilityLabel: strings.feed.a11y.lockedEpisode(lockedEpisode.index),
        }),
      }),
      'focus',
    );
  });

  it('leaves screen reader focus alone for a card off screen', async () => {
    await renderCard({ active: false });
    expect(focus).not.toHaveBeenCalled();
  });

  it('waits for the screen transition before moving focus', async () => {
    await renderCard({ screenReady: false });
    expect(focus).not.toHaveBeenCalled();
  });

  it('likes the episode', async () => {
    const { onToggleLike } = await renderCard();
    await fireEvent.press(screen.getByRole(strings.roles.button, { name: strings.feed.a11y.like }));
    expect(onToggleLike).toHaveBeenCalledWith(lockedEpisode.id);
  });

  it('shows a liked episode as liked', async () => {
    await renderCard({ liked: true });
    expect(screen.getByRole(strings.roles.button, { name: strings.feed.a11y.unlike })).toBeTruthy();
  });
});
