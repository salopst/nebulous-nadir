// apps/demo/src/lib/index.ts
// 2026-11-26T12:21:13
import greek from '../../data/strongs-greek.json';
import hebrew from '../../data/strongs-hebrew.json';
import latin from '../../data/strongs-latin.json';


export const pathKey = (p: string) => p.replace(/\/+$/, '') || '/';