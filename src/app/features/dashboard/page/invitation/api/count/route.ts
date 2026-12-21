import { connection } from "next/server";

import { NextResponse } from "next/server";

import { pool } from "@/lib/db";
import { getCurrentUser } from "@/lib/user";

export async function GET() {
  await connection();
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const result = await pool.query(
      `
      SELECT COUNT(*)::int AS count
      FROM project_invitations pi
      WHERE LOWER(pi.email) = (
        SELECT LOWER(u.email)
        FROM users u
        WHERE u.id = $1
      )
      AND pi.status = 'pending'
      AND pi.expires_at > NOW()
      `,
      [user.id]
    );

    return NextResponse.json({
      count: result.rows[0].count,
    });

  } catch (error) {
    console.error("INVITATION COUNT ERROR:", error);

    return NextResponse.json(
      { message: "Failed to get invitation count" },
      { status: 500 }
    );
  }
}
