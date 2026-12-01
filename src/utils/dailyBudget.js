// Cálculo do quanto dá para gastar por dia até o fim do mês.
//
// Os dias restantes são contados como no exemplo "dia 15 de um mês de 30
// dias → faltam 15 dias": do dia seguinte até o último dia do mês. No último
// dia do mês sobra 1 dia (o próprio dia), para nunca dividir por zero.

function daysInMonth(date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
}

// Arredonda para baixo nos centavos: melhor sobrar 1 centavo do que faltar.
function floorCents(value) {
  return Math.floor(value * 100) / 100
}

export function calculateDailyBudget(balance, today) {
  const year = today.getFullYear()
  const month = today.getMonth()
  const lastDay = daysInMonth(today)
  const day = today.getDate()

  const firstDay = day < lastDay ? day + 1 : day
  const remainingDays = lastDay - firstDay + 1
  const perDay = floorCents(balance / remainingDays)

  // Agrupa os dias restantes em semanas de segunda a domingo.
  const weeks = []
  for (let d = firstDay; d <= lastDay; d++) {
    const date = new Date(year, month, d)
    const isMonday = date.getDay() === 1
    if (weeks.length === 0 || isMonday) {
      weeks.push({ start: date, end: date, days: 0 })
    }
    const week = weeks[weeks.length - 1]
    week.end = date
    week.days += 1
  }

  return {
    remainingDays,
    perDay,
    perWeek: floorCents(perDay * 7),
    periodStart: new Date(year, month, firstDay),
    periodEnd: new Date(year, month, lastDay),
    weeks: weeks.map((week) => ({
      ...week,
      amount: floorCents(perDay * week.days),
    })),
  }
}
