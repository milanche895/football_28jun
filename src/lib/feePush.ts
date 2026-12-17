import { formatAmount, formatMonth } from './format'
import type { PushMessage } from './push'

export function feePushMessage(
  playerName: string | undefined,
  fee: { month: string; amount: number; isPaid: boolean }
): PushMessage {
  return {
    title: fee.isPaid ? 'Чланарина је плаћена' : 'Нова чланарина',
    body: `${playerName || 'Дете'} · ${formatMonth(fee.month)} · ${formatAmount(fee.amount)}`,
    url: '/roditelj?tab=clanarine',
  }
}
