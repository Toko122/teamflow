import "server-only"
import { cookies } from "next/headers"
import jwt from "jsonwebtoken"

export async function isLoggedIn() {
  const token = (await cookies()).get("token")?.value
  if (!token) return null

  try {
    const payload = jwt.verify(token, process.env.JWT!) as { id?: string }
    if (!payload.id) return null
    return { id: payload.id }
  } catch {
    return null
  }
}
