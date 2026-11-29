/// <reference lib="webworker" />
/** Runs the calculations off the main thread, so the exact search never blocks typing. */
import { Command, Outcome, run } from './core/commands';
import { Values } from './core/forms';
import { setLanguage } from './core/i18n';
import './ui/messages';

export interface Request {
  id: number;
  lang: string;
  command: Command;
  values: Values;
  fileName?: string;
}

export interface Response {
  id: number;
  outcome: Outcome;
}

self.onmessage = (event: MessageEvent<Request>) => {
  const { id, lang, command, values, fileName } = event.data;
  setLanguage(lang);
  const outcome = run(command, values, { fileName });
  (self as unknown as DedicatedWorkerGlobalScope).postMessage({ id, outcome } satisfies Response);
};
