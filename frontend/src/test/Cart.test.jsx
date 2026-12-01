import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, afterEach } from 'vitest';
import Cart from '../components/Cart';

describe('Cart', () => {
  it('exibe mensagem quando carrinho está vazio', () => {
    render(<Cart items={[]} onClear={() => {}} setItems={() => {}} />);
    expect(screen.getByText(/carrinho está vazio/i)).toBeInTheDocument();
  });

  it('exibe itens do carrinho quando preenchido', () => {
    const items = [{
      produto: { id: 1, descricao: 'Produto Teste', precoUnitario: 10.0 },
      quantidade: 2
    }];
    render(<Cart items={items} onClear={() => {}} setItems={() => {}} />);
    expect(screen.getByText('Produto Teste')).toBeInTheDocument();
  });

  it('exibe botão de esvaziar carrinho com itens', () => {
    const items = [{
      produto: { id: 1, descricao: 'Item A', precoUnitario: 5.0 },
      quantidade: 1
    }];
    render(<Cart items={items} onClear={() => {}} setItems={() => {}} />);
    expect(screen.getByText(/esvaziar carrinho/i)).toBeInTheDocument();
  });

  it('exibe botão gerar orçamento com itens', () => {
    const items = [{
      produto: { id: 1, descricao: 'Item B', precoUnitario: 20.0 },
      quantidade: 3
    }];
    render(<Cart items={items} onClear={() => {}} setItems={() => {}} />);
    expect(screen.getByText(/gerar orçamento/i)).toBeInTheDocument();
  });

  describe('fluxo de orçamento', () => {
    const tv = { id: 10, descricao: 'Televisor', precoUnitario: 2000 };
    afterEach(() => vi.restoreAllMocks());

    it('exige o nome do cliente antes de chamar a API', async () => {
      global.fetch = vi.fn();
      render(<Cart items={[{ produto: tv, quantidade: 1 }]} onClear={() => {}} setItems={() => {}} />);
      await userEvent.click(screen.getByRole('button', { name: /gerar orçamento/i }));
      expect(screen.getByRole('alert')).toHaveTextContent(/nome do cliente/i);
      expect(global.fetch).not.toHaveBeenCalled();
    });

    it('envia o pedido e mostra o orçamento gerado', async () => {
      global.fetch = vi.fn(() =>
        Promise.resolve({
          ok: true,
          status: 201,
          json: () =>
            Promise.resolve({
              id: 8, status: 'PENDENTE', custoItens: 2000, imposto: 540, desconto: 0, custoConsumidor: 2540,
              nomeCliente: 'Rafael Reis', estadoEntrega: 'RS', paisEntrega: 'Brasil', dataValidade: '2026-12-22',
            }),
        })
      );
      const onClear = vi.fn();
      render(<Cart items={[{ produto: tv, quantidade: 1 }]} onClear={onClear} setItems={() => {}} />);
      await userEvent.type(screen.getByLabelText(/nome do cliente/i), 'Rafael Reis');
      await userEvent.click(screen.getByRole('button', { name: 'RS' }));
      await userEvent.click(screen.getByRole('button', { name: /gerar orçamento/i }));

      const body = JSON.parse(global.fetch.mock.calls[0][1].body);
      expect(body).toEqual({
        nomeCliente: 'Rafael Reis', estadoEntrega: 'RS', paisEntrega: 'Brasil',
        itens: [{ idProduto: 10, qtdade: 1 }],
      });
      expect(await screen.findByRole('heading', { name: /orçamento #8/i })).toBeInTheDocument();
      expect(screen.getByText(/aguardando o cliente/i)).toBeInTheDocument();
      expect(screen.getByText(/válido até 22\/12\/2026/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /efetivar compra/i })).toBeInTheDocument();
      expect(onClear).toHaveBeenCalled();
    });
  });
});
