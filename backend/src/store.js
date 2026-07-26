// Armazenamento em memória — de propósito, pra manter o primeiro deploy
// focado em Nomad/Consul/Traefik/APISIX/observabilidade, sem já misturar
// Postgres + Vault nessa primeira rodada. Reinicia zerado a cada restart
// do container (ver README.md sobre como evoluir isso pra Postgres depois,
// seguindo o mesmo padrão do tasks-app).
let nextPratoId = 1;
let nextPedidoId = 1;

const pratos = new Map([
  [1, { id: 1, nome: "Feijoada", preco: 32.9, categoria: "prato principal" }],
  [2, { id: 2, nome: "Brigadeiro", preco: 6.5, categoria: "sobremesa" }],
]);
nextPratoId = 3;

const pedidos = new Map();

module.exports = {
  pratos: {
    listar: () => [...pratos.values()],
    buscar: (id) => pratos.get(id),
    criar: ({ nome, preco, categoria }) => {
      const prato = { id: nextPratoId++, nome, preco, categoria };
      pratos.set(prato.id, prato);
      return prato;
    },
    atualizar: (id, dados) => {
      const atual = pratos.get(id);
      if (!atual) return null;
      const atualizado = { ...atual, ...dados, id };
      pratos.set(id, atualizado);
      return atualizado;
    },
    remover: (id) => pratos.delete(id),
    tamanho: () => pratos.size,
  },
  pedidos: {
    listar: () => [...pedidos.values()],
    criar: ({ pratoId, quantidade }) => {
      const pedido = {
        id: nextPedidoId++,
        pratoId,
        quantidade,
        criadoEm: new Date().toISOString(),
      };
      pedidos.set(pedido.id, pedido);
      return pedido;
    },
  },
};
