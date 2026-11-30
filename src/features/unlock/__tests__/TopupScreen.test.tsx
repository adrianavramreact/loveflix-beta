import { fireEvent, render, screen } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';

import { COIN_PACKS, EPISODE_PRICE, STARTING_COINS } from '@/features/unlock/domain/pricing';
import { TopupScreen } from '@/features/unlock/screens/TopupScreen';
import { strings } from '@/shared/constants/strings';
import { getSeries } from '@/shared/data/catalog';

const series = getSeries('billionaires-secret')!;
const [firstPack, secondPack] = COIN_PACKS;
const focus = jest.spyOn(AccessibilityInfo, 'sendAccessibilityEvent');

async function renderScreen({ screenReady = true } = {}) {
  const onSelectPack = jest.fn();
  const onBuy = jest.fn();
  await render(
    <TopupScreen
      seriesTitle={series.title}
      option="episode"
      episodeFrom={5}
      episodeTo={5}
      thumbnail={series.poster}
      unlockPrice={EPISODE_PRICE}
      balance={STARTING_COINS}
      packs={COIN_PACKS}
      selectedPack={firstPack}
      screenReady={screenReady}
      onSelectPack={onSelectPack}
      onBuy={onBuy}
      onBack={jest.fn()}
    />,
  );
  return { onSelectPack, onBuy };
}

describe('TopupScreen', () => {
  beforeEach(() => focus.mockClear());

  it('shows the title', async () => {
    await renderScreen();
    expect(screen.getByRole(strings.roles.header, { name: strings.topup.title })).toBeTruthy();
  });

  it('moves screen reader focus to the selected pack once the screen is ready', async () => {
    await renderScreen();
    expect(focus).toHaveBeenCalledWith(
      expect.objectContaining({
        props: expect.objectContaining({
          accessibilityLabel: strings.topup.a11y.packLabel(
            firstPack.coins,
            firstPack.bonus,
            firstPack.price,
          ),
        }),
      }),
      'focus',
    );
  });

  it('waits for the screen transition before moving focus', async () => {
    await renderScreen({ screenReady: false });
    expect(focus).not.toHaveBeenCalled();
  });

  it('reads the balance and the unlock price on every pack', async () => {
    await renderScreen();
    expect(
      screen.getAllByHintText(strings.topup.a11y.packHint(STARTING_COINS, EPISODE_PRICE)),
    ).toHaveLength(COIN_PACKS.length);
  });

  it('lets the user pick a coin pack', async () => {
    const { onSelectPack } = await renderScreen();
    await fireEvent.press(
      screen.getByRole(strings.roles.radio, {
        name: strings.topup.a11y.packLabel(
          secondPack.coins,
          secondPack.bonus,
          secondPack.price,
          strings.topup.popular,
        ),
      }),
    );
    expect(onSelectPack).toHaveBeenCalledWith(secondPack.id);
  });

  it('buys the selected pack', async () => {
    const { onBuy } = await renderScreen();
    await fireEvent.press(
      screen.getByRole(strings.roles.button, {
        name: strings.topup.a11y.buy(firstPack.coins, firstPack.price),
      }),
    );
    expect(onBuy).toHaveBeenCalled();
  });
});
