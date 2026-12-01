import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import App from '../App';

beforeEach(() => {
  global.fetch = vi.fn(() =>
    Promise.resolve({ ok: true, json: () => Promise.resolve([]), text: () => Promise.resolve('') })
  );
});

describe('App', () => {
  it('renderiza o título da aplicação', () => {
    render(<App />);
    expect(screen.getByLabelText(/efetiva orçamento/i)).toBeInTheDocument();
  });

  it('exibe as três abas e o atalho do carrinho', () => {
    render(<App />);
    const nav = screen.getByRole('navigation', { name: /seções/i });
    expect(within(nav).getByRole('button', { name: /produtos/i })).toBeInTheDocument();
    expect(within(nav).getByRole('button', { name: /orçamento/i })).toBeInTheDocument();
    expect(within(nav).getByRole('button', { name: /gerencial/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /carrinho vazio/i })).toBeInTheDocument();
  });

  it('navega para área gerencial ao clicar', async () => {
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: /gerencial/i }));
    expect(screen.getByRole('heading', { name: /como foram as vendas/i })).toBeVisible();
  });

  it('navega para carrinho ao clicar', async () => {
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: /carrinho vazio/i }));
    expect(screen.getByRole('heading', { name: /fechar orçamento/i })).toBeVisible();
    expect(screen.getByText(/seu carrinho está vazio/i)).toBeVisible();
  });
});
