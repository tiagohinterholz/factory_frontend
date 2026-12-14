// Sem mais listagem/detalhe por ID — o empreendimento é sempre "o meu"
// (resolvido pelo token). Uma chave só, cobre o GET e as invalidações após
// PATCH.
export const businessKeys = {
  all: ["businesses"],
  certificate: ["businesses", "certificate"],
  self: ["businesses", "self"],
}
