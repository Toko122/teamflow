import { connection } from "next/server";

import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { isLoggedIn } from "@/lib/auth";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

const isUuid = (value: unknown): value is string => {
  return (
    typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      value
    )
  );
};

// ==========================================
// GET PROJECT DETAILS
// ==========================================

export async function GET(
  req: NextRequest,
  { params }: RouteContext
) {
  await connection();
  try {
    const { id } = await params;

    console.log("\n========== GET PROJECT DETAILS ==========");
    console.log("[PROJECT] URL:", req.url);
    console.log("[PROJECT] Received ID:", id);
    console.log("[PROJECT] ID type:", typeof id);
    console.log("[PROJECT] UUID valid:", isUuid(id));

    if (!isUuid(id)) {
      console.error("[PROJECT] Invalid project ID:", id);

      return NextResponse.json(
        {
          message: "Invalid project ID",
          debug: {
            receivedId: id,
            receivedType: typeof id,
            uuidValid: false,
          },
        },
        { status: 400 }
      );
    }

    const session = await isLoggedIn();

    console.log("[PROJECT] Session user:", session?.id ?? null);

    if (!session?.id) {
      console.error("[PROJECT] Unauthorized");

      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const projectResult = await pool.query(
      `
      SELECT
        p.id,
        p.name,
        p.description,
        p.created_at,
        p.start_date,
        p.end_date,
        p.organization_id,
        p.owner_id,

        o.name AS organization_name,

        owner.fullname AS owner_name,
        owner.email AS owner_email,

        CASE
          WHEN p.owner_id = $2 THEN 'owner'
          ELSE COALESCE(
            (
              SELECT pm.role
              FROM project_members pm
              WHERE pm.project_id = p.id
                AND pm.user_id = $2
              LIMIT 1
            ),
            (
              SELECT om.role
              FROM organization_members om
              WHERE om.organization_id = p.organization_id
                AND om.user_id = $2
              LIMIT 1
            ),
            'member'
          )
        END AS current_user_role

      FROM projects p

      INNER JOIN organizations o
        ON o.id = p.organization_id

      INNER JOIN users owner
        ON owner.id = p.owner_id

      WHERE p.id = $1

        AND (
          p.owner_id = $2

          OR EXISTS (
            SELECT 1
            FROM organization_members om
            WHERE om.organization_id = p.organization_id
              AND om.user_id = $2
          )

          OR EXISTS (
            SELECT 1
            FROM project_members pm
            WHERE pm.project_id = p.id
              AND pm.user_id = $2
          )
        )

      LIMIT 1
      `,
      [id, session.id]
    );

    console.log(
      "[PROJECT] Project rows:",
      projectResult.rows.length
    );

    if (projectResult.rows.length === 0) {
      console.warn("[PROJECT] Not found or access denied");

      return NextResponse.json(
        { message: "Project not found or access denied" },
        { status: 404 }
      );
    }

    const project = projectResult.rows[0];
    const role = project.current_user_role;

    const permissions = {
      role,
      canManageTasks: role === "owner" || role === "admin",
      canManageProject: role === "owner" || role === "admin",
    };

    delete project.current_user_role;

    const membersResult = await pool.query(
      `
      SELECT
        u.id,
        u.fullname AS name,
        u.email,

        CASE
          WHEN u.id = p.owner_id THEN 'owner'
          ELSE COALESCE(pm.role, 'member')
        END AS role,

        COALESCE(pm.joined_at, p.created_at) AS joined_at

      FROM projects p

      INNER JOIN users u
        ON u.id = p.owner_id

      LEFT JOIN project_members pm
        ON pm.project_id = p.id
        AND pm.user_id = u.id

      WHERE p.id = $1

      UNION ALL

      SELECT
        u.id,
        u.fullname AS name,
        u.email,
        pm.role,
        COALESCE(pm.joined_at, NOW()) AS joined_at

      FROM project_members pm

      INNER JOIN users u
        ON u.id = pm.user_id

      WHERE pm.project_id = $1
        AND pm.user_id <> (
          SELECT owner_id
          FROM projects
          WHERE id = $1
        )

      ORDER BY name ASC
      `,
      [id]
    );

    console.log(
      "[PROJECT] Members count:",
      membersResult.rows.length
    );

    console.log("[PROJECT] Successfully loaded:", id);
    console.log("========================================\n");

    return NextResponse.json(
      {
        message: "Project fetched successfully",
        project,
        members: membersResult.rows,
        permissions,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("\n========== GET PROJECT ERROR ==========");
    console.error(error);
    console.error("=======================================\n");

    return NextResponse.json(
      {
        message: "Failed to load project details",
      },
      { status: 500 }
    );
  }
}

// ==========================================
// DELETE PROJECT
// ==========================================

export async function DELETE(
  req: NextRequest,
  { params }: RouteContext
) {
  let client;

  try {
    const { id } = await params;

    console.log("\n========== DELETE PROJECT ==========");
    console.log("[DELETE] URL:", req.url);
    console.log("[DELETE] Project ID:", id);
    console.log("[DELETE] UUID valid:", isUuid(id));

    if (!isUuid(id)) {
      return NextResponse.json(
        {
          message: "Invalid project ID",
          debug: {
            receivedId: id,
            uuidValid: false,
          },
        },
        { status: 400 }
      );
    }

    const session = await isLoggedIn();

    if (!session?.id) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    client = await pool.connect();

    await client.query("BEGIN");

    const projectResult = await client.query(
      `
      SELECT
        p.id,
        p.name,
        p.organization_id,
        p.owner_id,

        CASE
          WHEN p.owner_id = $2 THEN 'owner'
          ELSE COALESCE(
            (
              SELECT pm.role
              FROM project_members pm
              WHERE pm.project_id = p.id
                AND pm.user_id = $2
              LIMIT 1
            ),
            (
              SELECT om.role
              FROM organization_members om
              WHERE om.organization_id = p.organization_id
                AND om.user_id = $2
              LIMIT 1
            )
          )
        END AS current_user_role

      FROM projects p

      WHERE p.id = $1

      FOR UPDATE
      `,
      [id, session.id]
    );

    if (projectResult.rows.length === 0) {
      await client.query("ROLLBACK");

      return NextResponse.json(
        { message: "Project not found" },
        { status: 404 }
      );
    }

    const project = projectResult.rows[0];
    const role = project.current_user_role;

    console.log("[DELETE] User role:", role);

    if (role !== "owner" && role !== "admin") {
      await client.query("ROLLBACK");

      return NextResponse.json(
        {
          message: "You don't have permission to delete this project",
        },
        { status: 403 }
      );
    }

    const deleteResult = await client.query(
      `
      DELETE FROM projects
      WHERE id = $1
      RETURNING id, name
      `,
      [id]
    );

    await client.query("COMMIT");

    console.log("[DELETE] Successfully deleted:", id);
    console.log("===================================\n");

    return NextResponse.json(
      {
        message: "Project deleted successfully",
        project: deleteResult.rows[0],
      },
      { status: 200 }
    );

  } catch (error) {
    if (client) {
      await client.query("ROLLBACK").catch(() => {});
    }

    console.error("\n========== DELETE PROJECT ERROR ==========");
    console.error(error);
    console.error("==========================================\n");

    return NextResponse.json(
      {
        message: "Failed to delete project",
      },
      { status: 500 }
    );

  } finally {
    client?.release();
  }
}
