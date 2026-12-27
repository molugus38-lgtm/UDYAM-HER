export function formatINR(value) {
  const number = Number(value) || 0
  const sign = number < 0 ? '-' : ''
  return `${sign}₹${Math.round(Math.abs(number)).toLocaleString('en-IN')}`
}

export function formatCompactINR(value) {
  const number = Number(value) || 0
  if (number >= 10000000) return `₹${(number / 10000000).toFixed(1).replace('.0', '')} Cr`
  if (number >= 100000) return `₹${(number / 100000).toFixed(1).replace('.0', '')}L`
  if (number >= 1000) return `₹${Math.round(number / 1000)}K`
  return formatINR(number)
}

export function cx(...values) {
  return values.filter(Boolean).join(' ')
}
