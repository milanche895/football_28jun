const CYRILLIC: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', ђ: 'dj', е: 'e', ж: 'z', з: 'z', и: 'i', ј: 'j', к: 'k', л: 'l',
  љ: 'lj', м: 'm', н: 'n', њ: 'nj', о: 'o', п: 'p', р: 'r', с: 's', т: 't', ћ: 'c', у: 'u', ф: 'f', х: 'h',
  ц: 'c', ч: 'c', џ: 'dz', ш: 's',
}

// Ћирилица и латиница, са квачицама и без њих, своде се на исти облик.
export function normalizeText(value: string) {
  return value
    .toLowerCase()
    .replace(/[а-џ]/g, (char) => CYRILLIC[char] ?? char)
    .replace(/đ/g, 'dj')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
}

// Свака реч из упита мора да постоји у неком од поља, редослед није битан.
export function matchesSearch(query: string, ...fields: (string | number | null | undefined)[]) {
  const words = normalizeText(query).split(/\s+/).filter(Boolean)
  if (!words.length) return true
  const text = normalizeText(fields.filter(Boolean).join(' '))
  return words.every((word) => text.includes(word))
}
