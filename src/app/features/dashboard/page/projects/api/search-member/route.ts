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

    const organizationId = req.nextUrl.searchParams
      .get("organizationId")
      ?.trim();

    if (
      !organizationId ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        organizationId
      )
    ) {
      return NextResponse.json(
        { message: "Invalid organization ID" },
        { status: 400 }
      );
    }

    // Check organization permissions
    const permissionResult = await pool.query(
      `
      SELECT role
      FROM organization_members
      WHERE organization_id = $1
        AND user_id = $2
        AND role IN ('owner', 'admin')
      LIMIT 1
      `,
      [organizationId, session.id]
    );

    if (permissionResult.rows.length === 0) {
      return NextResponse.json(
        {
          message: "You do not have permission to search members",
        },
        { status: 403 }
      );
    }

    if (!email || email.length < 2) {
      return NextResponse.json({ members: [] });
    }

    // Search all users, not only existing organization members
    const { rows } = await pool.query(
      `
      SELECT
        u.id,
        u.fullname AS name,
        u.email,

        EXISTS (
          SELECT 1
          FROM organization_members om
          WHERE om.organization_id = $1
            AND om.user_id = u.id
        ) AS is_project_member

      FROM users u

      WHERE
        LOWER(TRIM(u.email)) LIKE $2
        AND u.id <> $3

      ORDER BY
        CASE
          WHEN LOWER(TRIM(u.email)) = $4 THEN 0
          ELSE 1
        END,
        u.email ASC

      LIMIT 10
      `,
      [
        organizationId,
        `%${email}%`,
        session.id,
        email,
      ]
    );

    return NextResponse.json(
      {
        members: rows,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("SEARCH MEMBERS ERROR:", error);

    return NextResponse.json(
      { message: "Failed to search members" },
      { status: 500 }
    );
  }
}
