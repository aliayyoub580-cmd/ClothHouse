import { useEffect, useState } from 'react'
import { DEFAULT_DELIVERY_ID, getDeliveryMethod } from '../config/shipping'

const STORAGE_KEY = 'clothhouse-delivery-method'

export default function useDeliveryMethod() {
  const [selectedId, setSelectedId] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    return getDeliveryMethod(saved)?.id || DEFAULT_DELIVERY_ID
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, selectedId)
  }, [selectedId])

  return {
    selectedId,
    setSelectedId,
    selectedMethod: getDeliveryMethod(selectedId),
  }
}
