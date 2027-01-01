let _seq = 1

export function uid(prefix = 'id'): string {
  _seq += 1
  return `${prefix}_${Date.now().toString(36)}_${_seq.toString(36)}_${Math.random().toString(36).slice(2, 6)}`
}
