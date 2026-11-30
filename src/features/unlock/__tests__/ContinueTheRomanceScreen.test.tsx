import { fireEvent, render, screen } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';

import { EPISODE_PRICE, SEASON_PRICE } from '@/features/unlock/domain/pricing';
import { ContinueTheRomanceScreen } from '@/features/unlock/screens/ContinueTheRomanceScreen';
import { strings } from '@/shared/constants/strings';
import { getSeries } from '@/shared/data/catalog';

const series = getSeries('billionaires-secret')!;
const focus = jest.spyOn(AccessibilityInfo, 'sendAccessibilityEvent');

async function renderScreen(
  props: { onSelect?: jest.Mock; onUnlock?: jest.Mock; screenReady?: boolean } = {},
) {
  const onSelect = props.onSelect ?? jest.fn();
  const onUnlock = props.onUnlock ?? jest.fn();
  await render(
    <ContinueTheRomanceScreen
      episodeIndex={5}
      thumbnail={series.poster}
      showSeason
      seasonFrom={5}
      seasonTo={6}
      episodePrice={EPISODE_PRICE}
      seasonPrice={SEASON_PRICE}
      selected="season"
      screenReady={props.screenReady ?? true}
      onSelect={onSelect}
      onUnlock={onUnlock}
      onMaybeLater={jest.fn()}
    />,
  );
  return { onSelect, onUnlock };
}

describe('ContinueTheRomanceScreen', () => {
  beforeEach(() => focus.mockClear());

  it('shows the title with the locked episode', async () => {
    await renderScreen();
    expect(
      screen.getByRole(strings.roles.header, {
        name: strings.unlock.a11y.title(strings.unlock.title, 5),
      }),
    ).toBeTruthy();
  });

  it('moves screen reader focus to the title once the screen is ready', async () => {
    await renderScreen();
    expect(focus).toHaveBeenCalledWith(
      expect.objectContaining({
        props: expect.objectContaining({
          accessibilityLabel: strings.unlock.a11y.title(strings.unlock.title, 5),
        }),
      }),
      'focus',
    );
  });

  it('waits for the screen transition before moving focus', async () => {
    await renderScreen({ screenReady: false });
    expect(focus).not.toHaveBeenCalled();
  });

  it('reads the season option as the best value', async () => {
    await renderScreen();
    expect(
      screen.getByRole(strings.roles.radio, {
        name: strings.unlock.a11y.optionLabel(
          strings.unlock.seasonOption,
          strings.unlock.seasonOptionDetail(5, 6),
          SEASON_PRICE,
          strings.unlock.bestValue,
        ),
      }),
    ).toBeTruthy();
  });

  it('lets the user pick the single episode', async () => {
    const { onSelect } = await renderScreen();
    await fireEvent.press(
      screen.getByRole(strings.roles.radio, {
        name: strings.unlock.a11y.optionLabel(
          strings.unlock.episodeOption,
          strings.unlock.episodeOptionDetail,
          EPISODE_PRICE,
        ),
      }),
    );
    expect(onSelect).toHaveBeenCalledWith('episode');
  });

  it('unlocks with the selected option', async () => {
    const { onUnlock } = await renderScreen();
    await fireEvent.press(
      screen.getByRole(strings.roles.button, {
        name: strings.unlock.a11y.unlockNow(
          strings.unlock.unlockNow,
          strings.unlock.seasonOption,
          SEASON_PRICE,
        ),
      }),
    );
    expect(onUnlock).toHaveBeenCalled();
  });
});
