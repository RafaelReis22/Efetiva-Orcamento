package com.bcopstein.sistvendas.aplicacao.dtos;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedList;
import java.util.List;

import com.bcopstein.sistvendas.dominio.modelos.ItemPedidoModel;
import com.bcopstein.sistvendas.dominio.modelos.OrcamentoModel;

public class OrcamentoDTO {
    private long id;
    private List<ItemPedidoDTO> itens;
    private double custoItens;
    private double imposto;
    private double desconto;
    private double custoConsumidor;
    private String status;
    // Dados do cliente e da entrega (aditivos: clientes antigos ignoram).
    private String nomeCliente;
    private String estadoEntrega;
    private String paisEntrega;
    private String data;          // ISO-8601 (yyyy-MM-dd)
    private String dataValidade;  // ISO-8601 (yyyy-MM-dd)

    
    public OrcamentoDTO(long id, List<ItemPedidoDTO> itens, double custoItens, double imposto, double desconto, double custoConsumidor, String status) {
        this.id = id;
        this.itens = itens;
        this.custoItens = custoItens;
        this.imposto = imposto;
        this.desconto = desconto;
        this.custoConsumidor = custoConsumidor;
        this.status = status;
    }

    public long getId() {
        return id;
    }

    public List<ItemPedidoDTO> getItens(){
        return itens;
    }

    public double getCustoItens() {
        return custoItens;
    }

    public double getImposto() {
        return imposto;
    }

    public double getDesconto() {
        return desconto;
    }

    public double getCustoConsumidor() {
        return custoConsumidor;
    }

    
    public String getStatus() {
        return status;
    }

    public String getNomeCliente() {
        return nomeCliente;
    }

    public String getEstadoEntrega() {
        return estadoEntrega;
    }

    public String getPaisEntrega() {
        return paisEntrega;
    }

    public String getData() {
        return data;
    }

    public String getDataValidade() {
        return dataValidade;
    }

    private static String iso(LocalDate date) {
        return date == null ? null : date.toString();
    }

 
    public static OrcamentoDTO fromModel(OrcamentoModel orcamento){
        List<ItemPedidoDTO> itens = new ArrayList<>(orcamento.getItens().size());
        for(ItemPedidoModel ip:orcamento.getItens()){
            itens.add(ItemPedidoDTO.fromModel(ip));
        }
        OrcamentoDTO dto = new OrcamentoDTO(orcamento.getId(), itens, orcamento.getCustoItens(),
                                orcamento.getImposto(), orcamento.getDesconto(), orcamento.getCustoConsumidor(), orcamento.getStatus());
        dto.nomeCliente = orcamento.getNomeCliente();
        dto.estadoEntrega = orcamento.getEstadoEntrega();
        dto.paisEntrega = orcamento.getPaisEntrega();
        dto.data = iso(orcamento.getData());
        dto.dataValidade = iso(orcamento.getDataValidade());
        return dto;
    }
}

