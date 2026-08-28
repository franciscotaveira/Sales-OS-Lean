/**
 * OBSERVER-ONLY — sink de saída de observações.
 *
 * Um sink APENAS regista (log/append) observações já normalizadas. Não há
 * egress de rede: as implementações padrão escrevem em memória ou na consola.
 * A interface expõe apenas `record` — nenhum método envia, publica ou muta
 * qualquer sistema externo.
 */
import type { HavenObservation } from './schema.js';

export interface ObservationSink {
  /** Regista uma observação normalizada. Sem retorno de rede, sem envio. */
  record(observation: HavenObservation): void;
}

/** Sink em memória — acumula observações para inspeção/testes. Sem rede. */
export class InMemoryObservationSink implements ObservationSink {
  private readonly items: HavenObservation[] = [];

  record(observation: HavenObservation): void {
    this.items.push(observation);
  }

  /** Cópia imutável do que foi observado. */
  snapshot(): readonly HavenObservation[] {
    return [...this.items];
  }
}

/** Sink de consola — escreve em stdout via console. Sem rede. */
export class ConsoleObservationSink implements ObservationSink {
  record(observation: HavenObservation): void {
    // Apenas log local; nenhuma chamada de rede.
    console.info('[haven-observer]', JSON.stringify(observation));
  }
}
