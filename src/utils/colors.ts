export const PASTEL = [
  '#FF9AA2', '#FFB7B2', '#FFDAC1', '#E2F0CB',
  '#B5EAD7', '#C7CEEA', '#F0E6FF', '#FFE0F0',
  '#D4F0F0', '#FCE4EC',
] as const

export const RAINBOW = [
  '#FF6B6B', '#FF9F43', '#FECA57', '#48DBFB',
  '#0ABDE3', '#A29BFE', '#FD79A8',
] as const

export const NOTE_COLORS = [
  '#FF6B6B', '#FF9F43', '#FECA57', '#2ED573',
  '#48DBFB', '#A29BFE', '#FD79A8',
] as const

export function randomPastel(): string {
  return PASTEL[Math.floor(Math.random() * PASTEL.length)]
}

export function hslString(h: number, s = 80, l = 65): string {
  return `hsl(${h}, ${s}%, ${l}%)`
}
