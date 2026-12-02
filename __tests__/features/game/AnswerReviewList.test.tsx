import React from 'react';
import { render } from '@testing-library/react-native';
import { AnswerReviewList } from '@features/game/components/AnswerReviewList';

describe('AnswerReviewList', () => {
  it('renders correct, incorrect, and timed-out answer items with explanations', async () => {
    const { getByText } = await render(
      <AnswerReviewList
        items={[
          {
            questionNumber: 1,
            text: 'Birinci sual',
            correctOption: 'A',
            correctAnswer: 'Nizami Gəncəvi',
            selectedOption: 'A',
            selectedAnswer: 'Nizami Gəncəvi',
            isCorrect: true,
            timedOut: false,
            explanation: 'Xəmsə müəllifi',
            difficulty: 'Easy',
            points: 1,
          },
          {
            questionNumber: 2,
            text: 'İkinci sual',
            correctOption: 'C',
            correctAnswer: 'Bakı',
            selectedOption: null,
            selectedAnswer: null,
            isCorrect: false,
            timedOut: true,
            explanation: null,
            difficulty: 'Medium',
            points: 2,
          },
        ]}
      />,
    );

    expect(getByText('+1 xal')).toBeTruthy();
    expect(getByText('Xəmsə müəllifi')).toBeTruthy();
    expect(getByText('Vaxt bitdi')).toBeTruthy();
    expect(getByText('Cavab seçilmədi (vaxt bitdi)')).toBeTruthy();
  });
});
