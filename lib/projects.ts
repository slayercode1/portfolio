// Le premier projet est mis en avant ; le dernier aussi s'il resterait seul sur sa ligne.
export function isFeatured(index: number, total: number) {
  const lastIsAlone = (total - 1) % 2 === 1
  return index === 0 || (lastIsAlone && index === total - 1)
}
