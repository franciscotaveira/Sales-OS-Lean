/**
 * OBSERVER-ONLY — hard safety boundary.
 *
 * Este módulo fixa o modo do conector Haven em `observer`. Neste modo o pacote
 * apenas LÊ / INGERE / NORMALIZA / REGISTA sinais de entrada. Não existe — por
 * construção — nenhum caminho de saída: sem envio de mensagem, sem criação de
 * template, sem CAPI, sem reconfiguração de WABA, sem alteração de campanhas.
 *
 * Ativar qualquer caminho de saída (mode !== 'observer') EXIGE autorização
 * explícita e evidência de Lab. Este ficheiro documenta a fronteira; NÃO
 * implementa o caminho de saída.
 *
 * Nenhum valor real de credencial pode entrar no Lab. Toda a configuração de
 * ligação vem exclusivamente de env placeholders — nunca de valores literais.
 */

export const HAVEN_OBSERVER_MODE = 'observer' as const;
export type HavenObserverMode = typeof HAVEN_OBSERVER_MODE;

/**
 * Nomes de env placeholders. Referenciados, nunca populados no Lab.
 * Um valor ausente é o estado normal e esperado em Lab (fail-closed: sem
 * origem => nada é observado a partir da rede; apenas ingestão local/injetada).
 */
export const HAVEN_OBSERVER_ENV = {
  /** URL de origem do fluxo observado. Placeholder — sem valor real no Lab. */
  sourceUrl: 'HAVEN_OBSERVER_SOURCE_URL',
} as const;

export interface HavenObserverConfig {
  /** Fixo em 'observer'. Alterar exige autorização explícita + evidência de Lab. */
  readonly mode: HavenObserverMode;
  /**
   * Referência ao placeholder de origem (nome da env var), nunca o valor.
   * Mantido como referência para documentar a fronteira de ligação.
   */
  readonly sourceUrlEnvVar: string;
}

export function loadObserverConfig(): HavenObserverConfig {
  // Asserção dura: o modo é imutável neste pacote.
  const mode: HavenObserverMode = HAVEN_OBSERVER_MODE;
  if (mode !== 'observer') {
    // Inalcançável por construção — presente como guarda de regressão.
    throw new Error('haven-observer: outbound mode is not permitted without explicit authorization + Lab evidence');
  }
  return {
    mode,
    sourceUrlEnvVar: HAVEN_OBSERVER_ENV.sourceUrl,
  };
}
