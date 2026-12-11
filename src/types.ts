export type WeightEntry = {
  id: string
  value: number
  date: string
  userId: string
}

export type MeasureEntry = {
  id: string
  value: string
  date: string
  part: string
  userId: string
}

export type UserProfile = {
  uid: string
  email?: string | null
  displayName?: string | null
  photoURL?: string | null
  role?: string
}

export type TrendPoint = {
  date: string
  value: number
}
