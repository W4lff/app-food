// Chama a API sempre em /api/... (caminho relativo) — assim funciona
// independente do domínio, contanto que a rota administrativa (APISIX/
// Traefik) mande /api/* pro backend com PathPrefix + stripprefix, mesmo
// padrão já usado pelo tasks-api. Ver README.md deste repositório.
const API = "/api";

async function carregarPratos() {
  const res = await fetch(`${API}/pratos`);
  const pratos = await res.json();

  const lista = document.getElementById("lista-pratos");
  lista.innerHTML = pratos
    .map((p) => `<li>${p.nome} — R$ ${p.preco.toFixed(2)} <span>${p.categoria || ""}</span></li>`)
    .join("");

  const select = document.getElementById("pedido-prato");
  select.innerHTML = pratos
    .map((p) => `<option value="${p.id}">${p.nome}</option>`)
    .join("");
}

async function carregarPedidos() {
  const res = await fetch(`${API}/pedidos`);
  const pedidos = await res.json();
  const lista = document.getElementById("lista-pedidos");
  lista.innerHTML = pedidos
    .map((p) => `<li>Pedido #${p.id} — prato ${p.pratoId} × ${p.quantidade}</li>`)
    .join("");
}

document.getElementById("form-prato").addEventListener("submit", async (e) => {
  e.preventDefault();
  await fetch(`${API}/pratos`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      nome: document.getElementById("prato-nome").value,
      preco: Number(document.getElementById("prato-preco").value),
      categoria: document.getElementById("prato-categoria").value,
    }),
  });
  e.target.reset();
  carregarPratos();
});

document.getElementById("form-pedido").addEventListener("submit", async (e) => {
  e.preventDefault();
  await fetch(`${API}/pedidos`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      pratoId: Number(document.getElementById("pedido-prato").value),
      quantidade: Number(document.getElementById("pedido-quantidade").value),
    }),
  });
  carregarPedidos();
});

carregarPratos();
carregarPedidos();
