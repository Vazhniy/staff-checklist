import { render, screen } from '@testing-library/react';
import App from './App';

test('пока сотрудник не вошёл, показывается экран входа', () => {
  render(<App />);
  expect(screen.getByText('Вход в систему')).toBeInTheDocument();
  expect(screen.getByText('Номер телефона')).toBeInTheDocument();
});
