// Prompt para colar no Claude junto com o extrato (PDF ou texto). O Claude
// classifica cada gasto e devolve o JSON que o Painel financeiro importa —
// o painel é quem soma e calcula as porcentagens.
export const STATEMENT_PROMPT = `Você é um classificador de transações financeiras. Vou te enviar um extrato bancário (anexo ou colado abaixo).

Sua tarefa:
1. Considere APENAS as saídas (gastos). Ignore entradas, salário recebido, estornos, resgates e transferências entre contas do próprio titular.
2. Para cada gasto, identifique o estabelecimento/empresa REAL que recebeu o dinheiro a partir da descrição, do nome do recebedor ou do CNPJ.
   - Sempre que possível, PESQUISE NA INTERNET o nome ou o CNPJ para descobrir o nome comercial (ex.: CNPJ ou razão social da Raia Drogasil → "Drogasil").
   - A descrição pode vir abreviada, incompleta ou com a razão social em vez do nome comercial.
   - Exemplos: "RD SAUDE" → Drogasil → FARMACIA; "IFD*IFOOD" → iFood → DELIVERY; "AMAZON.COM" → Amazon → MARKETPLACE; "BYTEDANCE B" → TikTok Shop → MARKETPLACE; PIX para pessoa física (ex.: "JOSE CA") → TRANSFERENCIA PESSOAL.
   - Classifique pelo estabelecimento que recebeu, nunca pela forma de pagamento (PIX, débito, cartão).
3. Classifique cada gasto em UMA categoria, em MAIÚSCULAS. Prefira estas:
   MERCADO, DELIVERY, FARMACIA, RESTAURANTE, CAFETERIA, MARKETPLACE, TRANSPORTE, POSTO DE COMBUSTIVEL, SAUDE, EDUCACAO, ASSINATURAS, VESTUARIO, ELETRONICOS, ACADEMIA, ENTRETENIMENTO, SERVICOS, CONTAS DE CASA, TRANSFERENCIA PESSOAL, OUTROS.
   Se o estabelecimento claramente for de outra categoria, pode criar uma nova. Se não der para identificar com segurança nem após pesquisar, use INDETERMINADO.
4. Não calcule porcentagens nem totais — o painel faz isso.

Formato da resposta: devolva SOMENTE um JSON válido, sem texto antes ou depois, exatamente neste formato:
{
  "periodo": { "inicio": "AAAA-MM-DD", "fim": "AAAA-MM-DD" },
  "transacoes": [
    {
      "data": "AAAA-MM-DD",
      "descricao": "descrição como aparece no extrato",
      "estabelecimento": "nome comercial identificado",
      "cnpj": "00.000.000/0000-00 ou null se não houver",
      "categoria": "CATEGORIA",
      "valor": 123.45
    }
  ]
}

Regras do JSON:
- "valor" é número positivo com ponto decimal (sem "R$", sem sinal negativo).
- Uma entrada em "transacoes" para CADA gasto do extrato, sem agrupar.
- "periodo" é a primeira e a última data do extrato.`
