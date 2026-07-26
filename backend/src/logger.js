// Log estruturado em JSON, direto no stdout — o Promtail já lê isso de
// qualquer container via bind mount do Docker (nenhuma integração extra
// precisa ser feita aqui, só imprimir JSON por linha ajuda a filtrar/
// consultar no Loki depois, ex: `{container=~"app-food-backend.*"} | json`).
function log(level, msg, extra = {}) {
  console.log(
    JSON.stringify({
      level,
      msg,
      service: "app-food-backend",
      time: new Date().toISOString(),
      ...extra,
    })
  );
}

module.exports = {
  info: (msg, extra) => log("info", msg, extra),
  warn: (msg, extra) => log("warn", msg, extra),
  error: (msg, extra) => log("error", msg, extra),
};
