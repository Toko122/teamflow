import { connection } from "next/server";

import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { isLoggedIn } from "@/lib/auth";

export async function GET(req: NextRequest) {
  await connection();
  try {
    const session = await isLoggedIn();

    if (!session?.id) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const email = req.nextUrl.searchParams
      .get("email")
      ?.trim()
      .toLowerCase();

    const projectId = req.nextUrl.searchParams.get("projectId");

    if (!email || email.length < 2) {
      return NextResponse.json({ users: [] });
    }

    if (!projectId) {
      return NextResponse.json(
        { message: "Please select a project first." },
        { status: 400 }
      );
    }

    // Check project access
    const permissionResult = await pool.query(
      `
      SELECT p.id
      FROM projects p
      LEFT JOIN project_members pm
        ON pm.project_id = p.id
        AND pm.user_id = $2
      WHERE p.id = $1
        AND (
          p.owner_id = $2
          OR pm.role IN ('owner', 'admin')
        )
      LIMIT 1
      `,
      [projectId, session.id]
    );

    if (permissionResult.rows.length === 0) {
      return NextResponse.json(
        { message: "You cannot invite members to this project." },
        { status: 403 }
      );
    }

    // Search users and check their project membership
    const { rows } = await pool.query(
      `
      SELECT
        u.id,
        u.fullname,
        u.email,

        EXISTS (
          SELECT 1
          FROM project_members pm
          WHERE pm.project_id = $3
            AND pm.user_id = u.id
        ) AS is_project_member,

        EXISTS (
          SELECT 1
          FROM project_invitations pi
          WHERE pi.project_id = $3
            AND LOWER(pi.email) = LOWER(u.email)
            AND pi.status = 'pending'
            AND pi.expires_at > NOW()
        ) AS has_pending_invitation

      FROM users u

      WHERE LOWER(u.email) LIKE $1
        AND u.id <> $2

      ORDER BY u.email ASC
      LIMIT 10
      `,
      [`%${email}%`, session.id, projectId]
    );

    return NextResponse.json({ users: rows });

  } catch (error) {
    console.error("SEARCH USERS ERROR:", error);

    return NextResponse.json(
      { message: "Failed to search users" },
      { status: 500 }
    );
  }
}
