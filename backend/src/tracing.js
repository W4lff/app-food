// Precisa ser carregado ANTES de qualquer outro módulo (por isso o
// `-r ./src/tracing.js` no start script) — é assim que a auto-instrumentação
// do OpenTelemetry consegue interceptar o `require('express')`/`http` antes
// deles serem usados. Mesmo padrão de OTEL_SERVICE_NAME /
// OTEL_EXPORTER_OTLP_ENDPOINT já usado no lab-docs e no tasks-api, apontando
// pro Tempo (endpoint OTLP/HTTP, porta 4318).
const { NodeSDK } = require("@opentelemetry/sdk-node");
const {
  OTLPTraceExporter,
} = require("@opentelemetry/exporter-trace-otlp-http");
const {
  getNodeAutoInstrumentations,
} = require("@opentelemetry/auto-instrumentations-node");
const { Resource } = require("@opentelemetry/resources");
const {
  ATTR_SERVICE_NAME,
} = require("@opentelemetry/semantic-conventions");

const serviceName = process.env.OTEL_SERVICE_NAME || "app-food-backend";
const otlpEndpoint =
  process.env.OTEL_EXPORTER_OTLP_ENDPOINT || "http://localhost:4318";

const sdk = new NodeSDK({
  resource: new Resource({ [ATTR_SERVICE_NAME]: serviceName }),
  traceExporter: new OTLPTraceExporter({ url: `${otlpEndpoint}/v1/traces` }),
  instrumentations: [getNodeAutoInstrumentations()],
});

sdk.start();

process.on("SIGTERM", () => {
  sdk.shutdown().finally(() => process.exit(0));
});
