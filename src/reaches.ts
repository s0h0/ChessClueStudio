export function reaches(piece: string, x: number, y: number) {
  const a = Math.abs(x),
    b = Math.abs(y);
  if (!a && !b) return false;
  switch (piece) {
    case "P":
      return x === 0 && y === -1;
    case "N":
      return a * b === 2;
    case "B":
      return a === b;
    case "R":
      return a * b === 0;
    case "Q":
      return a === b || a * b === 0;
    case "K":
      return Math.max(a, b) === 1;
  }
}
