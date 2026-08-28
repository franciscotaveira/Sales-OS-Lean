/**
 * OBSERVER-ONLY — ponto de entrada público do pacote Haven Observer.
 *
 * Este pacote liga o Haven SOMENTE em modo observador: lê/ingere/normaliza/
 * regista sinais de entrada. É estruturalmente incapaz de enviar — não exporta
 * nenhuma função de envio, template, CAPI ou reconfiguração de WABA.
 */
export {
  HAVEN_OBSERVER_MODE,
  HAVEN_OBSERVER_ENV,
  loadObserverConfig,
  type HavenObserverMode,
  type HavenObserverConfig,
} from './config.js';

export {
  HavenChannelSchema,
  HavenSignalKindSchema,
  HavenInboundEventSchema,
  HavenObservationSchema,
  type HavenChannel,
  type HavenSignalKind,
  type HavenInboundEvent,
  type HavenObservation,
} from './schema.js';

export {
  InMemoryObservationSink,
  ConsoleObservationSink,
  type ObservationSink,
} from './sink.js';

export {
  createObserver,
  type Observer,
  type ObserverOptions,
} from './observer.js';
