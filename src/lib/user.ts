import "server-only"
import { pool } from "@/lib/db"
import { isLoggedIn } from "@/lib/auth"

export async function getCurrentUser() {
  const payload = await isLoggedIn()
  if (!payload) {
    console.log("getCurrentUser: no valid token/id")
    return null
  }

  const { rows } = await pool.query(
    "SELECT id, email, fullname FROM users WHERE id = $1",
    [payload.id]
  )

  if (!rows[0]) console.log("getCurrentUser: user not found, id =", payload.id)

  return (rows[0] as { id: string; email: string; fullname: string }) ?? null
  
}

export async function getCurrentUserId(): Promise<string | null> {
  const user = await getCurrentUser();

  return user?.id ?? null
}