import React from 'react';
import { act, fireEvent, render } from '@testing-library/react-native';
import { ExercisePickerCard } from '@/features/workout-planning/components/ExercisePickerCard';
import { ExerciseData, PersonalRecord } from '@/types/workout';
import { hapticNotify } from '@/core/utils/haptics';

jest.mock('@/core/utils/haptics', () => ({
  hapticNotify: jest.fn(),
}));

jest.mock('@expo/vector-icons', () => ({
  Ionicons: () => null,
}));

const mockedHaptic = jest.mocked(hapticNotify);

function makeExercise(overrides: Partial<ExerciseData> = {}): ExerciseData {
  return {
    id: 'ex1',
    name: 'Supino Reto',
    muscleGroup: 'Peito',
    mechanic: 'Composto',
    equipment: 'Barra',
    defaultSets: 3,
    ...overrides,
  };
}

function makePr(overrides: Partial<PersonalRecord> = {}): PersonalRecord {
  return {
    id: 'pr1',
    exerciseId: 'ex1',
    exerciseName: 'Supino Reto',
    muscleGroup: 'Peito',
    weight: 100,
    reps: 5,
    date: '2025-01-01',
    timestamp: '2025-01-01T00:00:00.000Z',
    ...overrides,
  };
}

async function renderCard(
  overrides: Partial<React.ComponentProps<typeof ExercisePickerCard>> = {},
) {
  const onAdd = jest.fn();
  const onCreateCustom = jest.fn();
  const utils = await render(
    <ExercisePickerCard
      item={makeExercise()}
      pr={undefined}
      onAdd={onAdd}
      isCreateAction={false}
      onCreateCustom={onCreateCustom}
      {...overrides}
    />,
  );
  return { onAdd, onCreateCustom, ...utils };
}

describe('ExercisePickerCard', () => {
  beforeEach(() => {
    mockedHaptic.mockClear();
  });

  it('renders the create action when isCreateAction is true', async () => {
    const { getByText } = await renderCard({ isCreateAction: true });
    expect(getByText('Criar exercício personalizado')).toBeTruthy();
    expect(getByText('ADICIONAR NOVO')).toBeTruthy();
  });

  it('calls onCreateCustom when the create card is pressed', async () => {
    const { getByText, onCreateCustom, onAdd } = await renderCard({ isCreateAction: true });
    await fireEvent.press(getByText('Criar exercício personalizado'));
    expect(onCreateCustom).toHaveBeenCalledTimes(1);
    expect(onAdd).not.toHaveBeenCalled();
  });

  it('returns null when there is no item and it is not a create action', async () => {
    const { toJSON } = await renderCard({ item: undefined as unknown as ExerciseData });
    expect(toJSON()).toBeNull();
  });

  it('renders exercise details and compound badge', async () => {
    const { getByText } = await renderCard();
    expect(getByText('Supino Reto')).toBeTruthy();
    expect(getByText('COMPOSTO')).toBeTruthy();
    expect(getByText('BARRA • PEITO')).toBeTruthy();
  });

  it('renders the isolated badge for isolated exercises', async () => {
    const { getByText } = await renderCard({
      item: makeExercise({ mechanic: 'Isolado' }),
    });
    expect(getByText('ISOLADO')).toBeTruthy();
  });

  it('shows the PR badge when a personal record exists', async () => {
    const { getByText } = await renderCard({ pr: makePr({ weight: 100 }) });
    expect(getByText('MAX: 100KG')).toBeTruthy();
  });

  it('does not show the PR badge without a personal record', async () => {
    const { queryByText } = await renderCard({ pr: undefined });
    expect(queryByText(/KG/)).toBeNull();
  });

  it('triggers haptics and onAdd when pressed', async () => {
    jest.useFakeTimers();
    const { getByText, onAdd } = await renderCard();
    await fireEvent.press(getByText('Supino Reto'));
    expect(mockedHaptic).toHaveBeenCalledTimes(1);
    expect(onAdd).toHaveBeenCalledWith(makeExercise());
    act(() => {
      jest.runOnlyPendingTimers();
    });
    jest.useRealTimers();
  });
});
