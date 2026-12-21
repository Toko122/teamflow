import { connection } from "next/server";

import { getCurrentUserId } from "@/lib/user";
import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function GET() {
  await connection();
  try {
    const userId = await getCurrentUserId();

    if (!userId) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const result = await pool.query(
      `
      SELECT
        o.id,
        o.name,
        o.description,
        o.created_at,
        om.role
      FROM organizations o
      INNER JOIN organization_members om
        ON om.organization_id = o.id
      WHERE om.user_id = $1
      ORDER BY o.created_at DESC
      `,
      [userId]
    );

    return NextResponse.json(
      { organizations: result.rows },
      { status: 200 }
    );

  } catch (error) {
    console.error("GET organizations error:", error);

    return NextResponse.json(
      { message: "Failed to fetch organizations" },
      { status: 500 }
    );
  }
}

// CREATE ORGANIZATION
export async function POST(req: NextRequest) {
  const client = await pool.connect();
  let transactionStarted = false;

  try {
    const userId = await getCurrentUserId();

    if (!userId) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await req.json();

    const name =
      typeof body.name === "string" ? body.name.trim() : "";

    const description =
      typeof body.description === "string"
        ? body.description.trim()
        : "";

    if (!name) {
      return NextResponse.json(
        { message: "Organization name is required" },
        { status: 400 }
      );
    }

    if (name.length > 120) {
      return NextResponse.json(
        { message: "Organization name is too long" },
        { status: 400 }
      );
    }

    await client.query("BEGIN");
    transactionStarted = true;

    const organizationResult = await client.query(
      `
      INSERT INTO organizations (
        name,
        description,
        owner_id
      )
      VALUES ($1, $2, $3)
      RETURNING id, name, description, owner_id, created_at
      `,
      [name, description || null, userId]
    );

    const organization = organizationResult.rows[0];

    await client.query(
      `
      INSERT INTO organization_members (
        organization_id,
        user_id,
        role
      )
      VALUES ($1, $2, 'owner')
      `,
      [organization.id, userId]
    );

    await client.query("COMMIT");
    transactionStarted = false;

    return NextResponse.json(
      {
        message: "Organization created successfully",
        organization: {
          ...organization,
          role: "owner",
        },
      },
      { status: 201 }
    );

  } catch (error: any) {
    if (transactionStarted) {
      await client.query("ROLLBACK");
    }

    console.error("POST organization error:", error);

    return NextResponse.json(
      { message: "Failed to create organization" },
      { status: 500 }
    );

  } finally {
    client.release();
  }
}

// DELETE ORGANIZATION
export async function DELETE(req: NextRequest) {
  const client = await pool.connect();
  let transactionStarted = false;

  try {
    const userId = await getCurrentUserId();

    if (!userId) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const organizationId = body.organizationId;

    if (
      typeof organizationId !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(organizationId)
    ) {
      return NextResponse.json(
        { message: "Invalid organization ID" },
        { status: 400 }
      );
    }

    await client.query("BEGIN");
    transactionStarted = true;

    // Lock organization and verify its owner
    const organizationResult = await client.query(
      `
      SELECT id, owner_id
      FROM organizations
      WHERE id = $1
      FOR UPDATE
      `,
      [organizationId]
    );

    const organization = organizationResult.rows[0];

    if (!organization) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return NextResponse.json(
        { message: "Organization not found" },
        { status: 404 }
      );
    }

    // Only the creator can delete
    if (organization.owner_id !== userId) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return NextResponse.json(
        {
          message: "Only the organization owner can delete this organization.",
        },
        { status: 403 }
      );
    }

    // Remove organization memberships
    await client.query(
      `
      DELETE FROM organization_members
      WHERE organization_id = $1
      `,
      [organizationId]
    );

    // Delete organization
    await client.query(
      `
      DELETE FROM organizations
      WHERE id = $1
        AND owner_id = $2
      `,
      [organizationId, userId]
    );

    await client.query("COMMIT");
    transactionStarted = false;

    return NextResponse.json(
      {
        message: "Organization deleted successfully",
        organizationId,
      },
      { status: 200 }
    );

  } catch (error: any) {
    if (transactionStarted) {
      await client.query("ROLLBACK");
    }

    console.error("DELETE ORGANIZATION ERROR:", {
      message: error.message,
      code: error.code,
      detail: error.detail,
      constraint: error.constraint,
    });

    if (error.code === "23503") {
      return NextResponse.json(
        {
          message:
            "This organization cannot be deleted because it has related records. Remove or transfer its projects and related data first.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { message: "Failed to delete organization" },
      { status: 500 }
    );

  } finally {
    client.release();
  }
}
