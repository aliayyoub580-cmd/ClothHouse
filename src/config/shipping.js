export const DELIVERY_METHODS = [
  {
    id: 'tcs_express',
    name: 'TCS Express',
    price: 350,
    deliveryLabel: '3–4 Business Days',
    minDays: 3,
    maxDays: 4,
    icon: 'truck',
    badge: 'Fastest',
  },
  {
    id: 'mp_courier',
    name: 'M&P Courier',
    price: 280,
    deliveryLabel: '4–5 Business Days',
    minDays: 4,
    maxDays: 5,
    icon: 'package',
    badge: 'Recommended',
  },
  {
    id: 'pakistan_post',
    name: 'Pakistan Post (PostEx)',
    price: 220,
    deliveryLabel: '5–7 Business Days',
    minDays: 5,
    maxDays: 7,
    icon: 'mail',
    badge: 'Lowest Cost',
  },
]

export const DEFAULT_DELIVERY_ID = 'mp_courier'

export const getDeliveryMethod = (id) =>
  DELIVERY_METHODS.find(method => method.id === id) ||
  DELIVERY_METHODS.find(method => method.id === DEFAULT_DELIVERY_ID)

const addBusinessDays = (date, days) => {
  const result = new Date(date)
  let added = 0
  while (added < days) {
    result.setDate(result.getDate() + 1)
    if (result.getDay() !== 0 && result.getDay() !== 6) added += 1
  }
  return result
}

export const getEstimatedDeliveryRange = (method, from = new Date()) => {
  const start = addBusinessDays(from, method.minDays)
  const end = addBusinessDays(from, method.maxDays)
  const format = date => date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
  return `${format(start)} – ${format(end)}`
}
