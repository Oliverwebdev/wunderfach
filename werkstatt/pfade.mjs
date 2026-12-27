// Wo die Quellen der Spiele liegen. Standard: Ordner neben diesem Projekt. Anders geht es mit Umgebungsvariablen.
import { resolve } from 'node:path';
export const FUNDLING = resolve(process.env.FUNDLING || '../fundling');
export const SCHROTTGOTT = resolve(process.env.SCHROTTGOTT || '../schrottgott');
export const NACHTPOST = resolve(process.env.NACHTPOST || 'spiele/nachtpost');
export const CHROME = process.env.CHROME || '/usr/bin/google-chrome';
