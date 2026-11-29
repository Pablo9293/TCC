/**
 * Parâmetros de regra do protótipo, centralizados em um único ponto.
 *
 * MIN_INTERVAL_DAYS: simplificação do protótipo (60 dias para todos os doadores).
 * A norma real distingue homens (2 meses, até 4 doações/ano) e mulheres
 * (3 meses, até 3 doações/ano). O HemoApp não realiza triagem clínica.
 *
 * CRITICAL_STOCK_THRESHOLD: parâmetro do protótipo (padrão 15 bolsas), configurável
 * pela variável de ambiente CRITICAL_STOCK_THRESHOLD. Não é uma regra oficial.
 */
export const MIN_INTERVAL_DAYS = 60;

function readPositiveInt(raw: string | undefined, fallback: number): number {
  const value = Number(raw);
  return Number.isInteger(value) && value > 0 ? value : fallback;
}

export const CRITICAL_STOCK_THRESHOLD = readPositiveInt(process.env.CRITICAL_STOCK_THRESHOLD, 15);
