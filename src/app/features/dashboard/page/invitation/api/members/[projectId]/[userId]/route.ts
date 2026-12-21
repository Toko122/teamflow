
import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { isLoggedIn } from "@/lib/auth";

type Context = {
  params: Promise<{
    projectId: string;
    userId: string;
  }>;
};

const allowedRoles = ["admin", "member"];


export async function PATCH(
  req: NextRequest,
  context: Context
) {
  const client = await pool.connect();

  try {
    const session = await isLoggedIn();

    if (!session?.id) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { projectId, userId } = await context.params;
    const body = await req.json();
    const role = body.role;

    if (!allowedRoles.includes(role)) {
      return NextResponse.json(
        { message: "Invalid project role." },
        { status: 400 }
      );
    }

    if (userId === session.id) {
      return NextResponse.json(
        { message: "You cannot change your own role." },
        { status: 403 }
      );
    }

    await client.query("BEGIN");

    const manager = await client.query(
      `
      SELECT role
      FROM project_members
      WHERE project_id = $1
        AND user_id = $2
        AND role IN ('owner', 'admin')
      FOR UPDATE
      `,
      [projectId, session.id]
    );

    if (manager.rowCount === 0) {
      await client.query("ROLLBACK");

      return NextResponse.json(
        { message: "You are not allowed to manage this project." },
        { status: 403 }
      );
    }

    // Find target member.
    const member = await client.query(
      `
      SELECT role
      FROM project_members
      WHERE project_id = $1
        AND user_id = $2
      FOR UPDATE
      `,
      [projectId, userId]
    );

    if (member.rowCount === 0) {
      await client.query("ROLLBACK");

      return NextResponse.json(
        { message: "Project member not found." },
        { status: 404 }
      );
    }

    if (member.rows[0].role === "owner") {
      await client.query("ROLLBACK");

      return NextResponse.json(
        { message: "The project owner role cannot be changed." },
        { status: 403 }
      );
    }

    await client.query(
      `
      UPDATE project_members
      SET role = $1
      WHERE project_id = $2
        AND user_id = $3
      `,
      [role, projectId, userId]
    );

    await client.query("COMMIT");

    return NextResponse.json({
      message: "Member role updated successfully.",
      role,
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("UPDATE PROJECT MEMBER ROLE:", error);

    return NextResponse.json(
      { message: "Failed to update member role." },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}

export async function DELETE(
  req: NextRequest,
  context: Context
) {
  const client = await pool.connect();

  try {
    const session = await isLoggedIn();

    if (!session?.id) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { projectId, userId } = await context.params;

    if (userId === session.id) {
      return NextResponse.json(
        { message: "You cannot remove yourself using this action." },
        { status: 403 }
      );
    }

    await client.query("BEGIN");

    // Check manager permissions.
    const manager = await client.query(
      `
      SELECT role
      FROM project_members
      WHERE project_id = $1
        AND user_id = $2
        AND role IN ('owner', 'admin')
      FOR UPDATE
      `,
      [projectId, session.id]
    );

    if (manager.rowCount === 0) {
      await client.query("ROLLBACK");

      return NextResponse.json(
        { message: "You are not allowed to manage this project." },
        { status: 403 }
      );
    }

    // Find target member.
    const member = await client.query(
      `
      SELECT role
      FROM project_members
      WHERE project_id = $1
        AND user_id = $2
      FOR UPDATE
      `,
      [projectId, userId]
    );

    if (member.rowCount === 0) {
      await client.query("ROLLBACK");

      return NextResponse.json(
        { message: "Project member not found." },
        { status: 404 }
      );
    }

    if (member.rows[0].role === "owner") {
      await client.query("ROLLBACK");

      return NextResponse.json(
        { message: "The project owner cannot be removed." },
        { status: 403 }
      );
    }

    // Delete only from this project.
    await client.query(
      `
      DELETE FROM project_members
      WHERE project_id = $1
        AND user_id = $2
      `,
      [projectId, userId]
    );

    await client.query("COMMIT");

    return NextResponse.json({
      message: "Member removed from project successfully.",
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("REMOVE PROJECT MEMBER:", error);

    return NextResponse.json(
      { message: "Failed to remove member from project." },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}
