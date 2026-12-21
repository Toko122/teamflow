import { connection } from "next/server";
import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/user"

export async function GET() {
  await connection();
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }
    return NextResponse.json({ user })
  } catch (error) {
    console.error("Fetch me error:", error)
    return NextResponse.json({ message: "Failed to fetch user" }, { status: 500 })
  }
}