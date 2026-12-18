import { readFileSync } from 'node:fs';
import { parseCalibration } from './calibration.js';

export function validate(path: string): string {
  const data = parseCalibration(readFileSync(path, 'utf8'));
  const pending = Object.values(data.measurements).filter((m) => m.status === 'pending').length;
  return `${data.characterId} r${String(data.revision)} · ${String(data.height.targetMm)} mm · 待校准 ${String(pending)} 项`;
}
