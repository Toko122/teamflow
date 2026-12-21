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
      SELECT
        p.id,
        p.name,
        p.description,
        p.created_at,
        p.organization_id,
        p.owner_id,

        o.name AS organization_name,

        (p.owner_id = $1) AS is_owner,

        (
          p.owner_id = $1
          OR EXISTS (
            SELECT 1
            FROM project_members pm
            WHERE pm.project_id = p.id
              AND pm.user_id = $1
              AND pm.role IN ('owner', 'admin')
          )
        ) AS can_manage_members

      FROM projects p

      LEFT JOIN organizations o
        ON o.id = p.organization_id

      WHERE
        p.owner_id = $1
        OR EXISTS (
          SELECT 1
          FROM project_members pm
          WHERE pm.project_id = p.id
            AND pm.user_id = $1
        )

      ORDER BY p.created_at DESC
      `,
      [user.id]
    );

    return NextResponse.json(
      {
        message: "Projects fetched successfully",
        projects: result.rows,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get projects error:", error);

    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
