const express = require("express");
const logger = require("./logger");
const store = require("./store");
const {
  register,
  pratosGauge,
  pedidosCounter,
  httpMetricsMiddleware,
} = require("./metrics");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(httpMetricsMiddleware);

pratosGauge.set(store.pratos.tamanho());

app.get("/healthz", (req, res) => res.status(200).json({ status: "ok" }));

app.get("/metrics", async (req, res) => {
  res.set("Content-Type", register.contentType);
  res.end(await register.metrics());
});

app.get("/pratos", (req, res) => {
  res.json(store.pratos.listar());
});

app.post("/pratos", (req, res) => {
  const { nome, preco, categoria } = req.body;
  if (!nome || typeof preco !== "number") {
    logger.warn("tentativa de criar prato invalido", { body: req.body });
    return res.status(400).json({ erro: "nome e preco (numero) são obrigatórios" });
  }
  const prato = store.pratos.criar({ nome, preco, categoria });
  pratosGauge.set(store.pratos.tamanho());
  logger.info("prato criado", { pratoId: prato.id, nome });
  res.status(201).json(prato);
});

app.put("/pratos/:id", (req, res) => {
  const id = Number(req.params.id);
  const atualizado = store.pratos.atualizar(id, req.body);
  if (!atualizado) return res.status(404).json({ erro: "prato não encontrado" });
  logger.info("prato atualizado", { pratoId: id });
  res.json(atualizado);
});

app.delete("/pratos/:id", (req, res) => {
  const id = Number(req.params.id);
  const removeu = store.pratos.remover(id);
  pratosGauge.set(store.pratos.tamanho());
  if (!removeu) return res.status(404).json({ erro: "prato não encontrado" });
  logger.info("prato removido", { pratoId: id });
  res.status(204).end();
});

app.get("/pedidos", (req, res) => {
  res.json(store.pedidos.listar());
});

app.post("/pedidos", (req, res) => {
  const { pratoId, quantidade } = req.body;
  const prato = store.pratos.buscar(Number(pratoId));
  if (!prato) {
    logger.warn("pedido recusado: prato inexistente", { pratoId });
    return res.status(400).json({ erro: "pratoId não existe" });
  }
  const pedido = store.pedidos.criar({
    pratoId: prato.id,
    quantidade: quantidade || 1,
  });
  pedidosCounter.inc();
  logger.info("pedido criado", { pedidoId: pedido.id, pratoId: prato.id });
  res.status(201).json(pedido);
});

app.listen(PORT, () => {
  logger.info(`app-food-backend ouvindo na porta ${PORT}`);
});
