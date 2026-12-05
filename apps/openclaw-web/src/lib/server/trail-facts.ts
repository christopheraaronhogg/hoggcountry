import yaml from 'js-yaml';
import type { TrailFacts } from '../../../../../src/data/trailFacts';
import trailFactsYaml from '../../../../../src/data/trail-facts.yaml?raw';

let parsed: TrailFacts | null = null;

export function loadBundledTrailFacts(): TrailFacts {
  parsed ??= yaml.load(trailFactsYaml) as TrailFacts;
  return parsed;
}
