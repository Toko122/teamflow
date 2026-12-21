import { connection } from "next/server";

import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { getCurrentUser } from "@/lib/user";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await connection();
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;

    const result = await pool.query(
      `
      SELECT
        o.id AS organization_id,
        o.name AS organization_name,
        o.description AS organization_description,
        o.created_at AS organization_created_at,

        p.id AS project_id,
        p.name AS project_name,
        p.description AS project_description,
        p.created_at AS project_created_at,
        p.organization_id

      FROM organizations o

      LEFT JOIN projects p
        ON p.organization_id = o.id

      WHERE
        o.id = $1
        AND (
          o.owner_id = $2
          OR EXISTS (
            SELECT 1
            FROM organization_members om
            WHERE om.organization_id = o.id
              AND om.user_id = $2
          )
        )

      ORDER BY p.created_at DESC
      `,
      [id, user.id]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { message: "Organization not found" },
        { status: 404 }
      );
    }

    const firstRow = result.rows[0];

    const organization = {
      id: firstRow.organization_id,
      name: firstRow.organization_name,
      description: firstRow.organization_description,
      created_at: firstRow.organization_created_at,
    };

    const projects = result.rows
      .filter((row) => row.project_id !== null)
      .map((row) => ({
        id: row.project_id,
        name: row.project_name,
        description: row.project_description,
        created_at: row.project_created_at,
        organization_id: row.organization_id,
      }));

    return NextResponse.json(
      {
        message: "Organization overview fetched successfully",
        organization,
        projects,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Get organization overview error:", error);

    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
