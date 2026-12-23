
import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization");
    const expectedToken = process.env.N8N_INTEGRATION_TOKEN;

    if (!expectedToken || authHeader !== `Bearer ${expectedToken}`) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const userId = "000f4cd0-4bc3-4553-8e59-94f5760bcaf7";
    const organizationId = "246c5898-bd7d-4c44-9c7d-8140f15973bd";

    const body = await req.json();
    const { name, description } = body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      name.trim().length > 120
    ) {
      return NextResponse.json(
        { message: "Invalid project name" },
        { status: 400 }
      );
    }

    if (
      description !== undefined &&
      description !== null &&
      typeof description !== "string"
    ) {
      return NextResponse.json(
        { message: "Invalid description" },
        { status: 400 }
      );
    }

    if (typeof description === "string" && description.length > 5000) {
      return NextResponse.json(
        { message: "Description is too long" },
        { status: 400 }
      );
    }

    const permission = await pool.query(
      `
      SELECT 1
      FROM organization_members
      WHERE user_id = $1
        AND organization_id = $2
        AND role IN ('owner', 'admin')
      LIMIT 1
      `,
      [userId, organizationId]
    );

    if (permission.rows.length === 0) {
      return NextResponse.json(
        { message: "Insufficient organization permissions" },
        { status: 403 }
      );
    }

    const result = await pool.query(
      `
      INSERT INTO projects (
        organization_id,
        owner_id,
        name,
        description
      )
      VALUES ($1, $2, $3, $4)
      RETURNING id, name, description, created_at
      `,
      [
        organizationId,
        userId,
        name.trim(),
        typeof description === "string"
          ? description.trim() || null
          : null,
      ]
    );

    return NextResponse.json(
      {
        message: "Project created successfully",
        project: result.rows[0],
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("N8N PROJECT API ERROR:", error);

    return NextResponse.json(
      { message: "Error creating project" },
      { status: 500 }
    );
  }
}
