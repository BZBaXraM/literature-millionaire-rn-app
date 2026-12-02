import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { QuestionCard } from '@features/game/components/QuestionCard';
import { ContainerProvider, createDefaultContainer } from '@infrastructure/di/container';

describe('QuestionCard', () => {
  it('renders all 4 options and calls onSelect with chosen letter', async () => {
    const onSelect = jest.fn();
    const { getByText } = await render(
      <ContainerProvider container={createDefaultContainer()}>
        <QuestionCard
          question={{
            id: 1,
            text: '«Ölülər» pyesinin müəllifi kimdir?',
            optionA: 'Cəlil Məmmədquluzadə',
            optionB: 'Mirzə Fətəli Axundzadə',
            optionC: 'Hüseyn Cavid',
            optionD: 'Üzeyir Hacıbəyli',
            difficulty: 'Easy',
            category: 'Ədəbiyyat',
          }}
          disabled={false}
          onSelect={onSelect}
        />
      </ContainerProvider>,
    );

    expect(getByText('«Ölülər» pyesinin müəllifi kimdir?')).toBeTruthy();
    expect(getByText('Asan')).toBeTruthy();
    await fireEvent.press(getByText('Cəlil Məmmədquluzadə'));
    expect(onSelect).toHaveBeenCalledWith('A');
  });

  it('does not call onSelect when disabled', async () => {
    const onSelect = jest.fn();
    const { getByText } = await render(
      <ContainerProvider container={createDefaultContainer()}>
        <QuestionCard
          question={{
            id: 2,
            text: 'Test sualı',
            optionA: 'Variant 1',
            optionB: 'Variant 2',
            optionC: 'Variant 3',
            optionD: 'Variant 4',
            difficulty: 'Hard',
            category: 'Tarix',
          }}
          disabled
          selectedOption="B"
          onSelect={onSelect}
        />
      </ContainerProvider>,
    );

    await fireEvent.press(getByText('Variant 1'));
    expect(onSelect).not.toHaveBeenCalled();
  });
});
