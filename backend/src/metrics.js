const client = require("prom-client");

const register = new client.Registry();
client.collectDefaultMetrics({ register });

const httpDuration = new client.Histogram({
  name: "http_request_duration_seconds",
  help: "Duração das requisições HTTP em segundos",
  labelNames: ["method", "route", "status"],
  buckets: [0.01, 0.05, 0.1, 0.3, 0.5, 1, 2, 5],
  registers: [register],
});

const pratosGauge = new client.Gauge({
  name: "app_food_pratos_total",
  help: "Quantidade de pratos cadastrados no cardápio",
  registers: [register],
});

const pedidosCounter = new client.Counter({
  name: "app_food_pedidos_criados_total",
  help: "Total de pedidos criados desde o start do processo",
  registers: [register],
});

// Middleware Express que mede toda requisição — registra pelo `route`
// (padrão da rota, ex: "/pratos/:id"), não pela URL crua, senão cada ID
// diferente vira uma série temporal nova (cardinalidade explodindo).
function httpMetricsMiddleware(req, res, next) {
  const end = httpDuration.startTimer();
  res.on("finish", () => {
    const route = req.route ? req.route.path : req.path;
    end({ method: req.method, route, status: res.statusCode });
  });
  next();
}

module.exports = { register, pratosGauge, pedidosCounter, httpMetricsMiddleware };
