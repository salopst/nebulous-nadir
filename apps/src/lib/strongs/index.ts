import greek from '../../data/greek.json';
import hebrew from '../../data/hebrew.json';
import latin from '../../data/latin.json';

// ...unchanged...

// Server pathname ("/posts/") and location.pathname must hash identically,
// otherwise the client "refresh" swaps the word on load.
export const pathKey = (p: string) => p.replace(/\/+$/, '') || '/';