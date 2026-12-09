import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { CreateExerciseModal } from '@/features/workout-planning/components/CreateExerciseModal';

jest.mock('@/shared/ui/Overlay', () => {
  const { View } = jest.requireActual('react-native');
  return {
    Overlay: ({ visible, children }: { visible: boolean; children: React.ReactNode }) =>
      visible ? <View>{children}</View> : null,
  };
});

async function setup(overrides: Partial<React.ComponentProps<typeof CreateExerciseModal>> = {}) {
  const onClose = jest.fn();
  const onSubmit = jest.fn();
  const utils = await render(
    <CreateExerciseModal visible onClose={onClose} onSubmit={onSubmit} {...overrides} />,
  );
  return { onClose, onSubmit, ...utils };
}

describe('CreateExerciseModal', () => {
  it('renders nothing when not visible', async () => {
    const { queryByText } = await setup({ visible: false });
    expect(queryByText('Novo Exercício Personalizado')).toBeNull();
  });

  it('renders the title and actions', async () => {
    const { getByText } = await setup();
    expect(getByText('Novo Exercício Personalizado')).toBeTruthy();
    expect(getByText('Salvar')).toBeTruthy();
    expect(getByText('Cancelar')).toBeTruthy();
  });

  it('does not submit when the name is empty', async () => {
    const { getByText, onSubmit, onClose } = await setup();
    await fireEvent.press(getByText('Salvar'));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('does not submit when the name is only whitespace', async () => {
    const { getByPlaceholderText, getByText, onSubmit } = await setup();
    await fireEvent.changeText(getByPlaceholderText('Ex: Supino Inclinado com Halteres'), '   ');
    await fireEvent.press(getByText('Salvar'));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits trimmed name with default group and equipment', async () => {
    const { getByPlaceholderText, getByText, onSubmit, onClose } = await setup();
    await fireEvent.changeText(
      getByPlaceholderText('Ex: Supino Inclinado com Halteres'),
      '  Supino  ',
    );
    await fireEvent.press(getByText('Salvar'));
    expect(onSubmit).toHaveBeenCalledWith({
      name: 'Supino',
      muscleGroup: 'Peito',
      equipment: 'Barra',
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('submits the selected muscle group and equipment', async () => {
    const { getByPlaceholderText, getByText, onSubmit } = await setup();
    await fireEvent.changeText(getByPlaceholderText('Ex: Supino Inclinado com Halteres'), 'Remada');
    await fireEvent.press(getByText('Costas'));
    await fireEvent.press(getByText('Polia'));
    await fireEvent.press(getByText('Salvar'));
    expect(onSubmit).toHaveBeenCalledWith({
      name: 'Remada',
      muscleGroup: 'Costas',
      equipment: 'Polia',
    });
  });

  it('resets the form after a successful submission', async () => {
    const { getByPlaceholderText, getByText, onSubmit } = await setup();
    const input = getByPlaceholderText('Ex: Supino Inclinado com Halteres');
    await fireEvent.changeText(input, 'Supino');
    await fireEvent.press(getByText('Salvar'));
    expect(input.props.value).toBe('');
    await fireEvent.changeText(input, 'Agachamento');
    await fireEvent.press(getByText('Salvar'));
    expect(onSubmit).toHaveBeenLastCalledWith({
      name: 'Agachamento',
      muscleGroup: 'Peito',
      equipment: 'Barra',
    });
  });

  it('calls onClose when cancel is pressed', async () => {
    const { getByText, onSubmit, onClose } = await setup();
    await fireEvent.press(getByText('Cancelar'));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
