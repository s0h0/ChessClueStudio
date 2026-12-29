export function squareAt(row: number, col: number) { return "abcdefgh"[col] + (8-row); }
export function toggleSquare(painted: string[], square: string) { return painted.includes(square) ? painted.filter(s=>s!==square) : [...painted,square]; }
export function paintMatches(painted: string[], targets: string[]) { return new Set(painted).size===painted.length && painted.length===targets.length && targets.every(s=>painted.includes(s)); }
