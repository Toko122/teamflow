
import { NextRequest, NextResponse } from "next/server";
import { createHash, randomBytes } from "crypto";

import { pool } from "@/lib/db";
import { isLoggedIn } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const session = await isLoggedIn();

    if (!session?.id) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { projectId, recipientId } = await req.json();

    if (!projectId || !recipientId) {
      return NextResponse.json(
        { message: "Project and recipient are required" },
        { status: 400 }
      );
    }

    if (session.id === recipientId) {
      return NextResponse.json(
        { message: "You cannot invite yourself" },
        { status: 400 }
      );
    }

    // 1. Check project invitation permission
    const permission = await pool.query(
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
      `,
      [projectId, session.id]
    );

    if (!permission.rowCount) {
      return NextResponse.json(
        { message: "You do not have permission to invite users" },
        { status: 403 }
      );
    }

    // 2. Find recipient
    const recipientResult = await pool.query(
      `
      SELECT id, email, fullname
      FROM users
      WHERE id = $1
      `,
      [recipientId]
    );

    if (!recipientResult.rowCount) {
      return NextResponse.json(
        { message: "User not found" },
        { status: 404 }
      );
    }

    const recipient = recipientResult.rows[0];

    // 3. Check existing membership
    const existingMember = await pool.query(
      `
      SELECT 1
      FROM project_members
      WHERE project_id = $1
        AND user_id = $2
      `,
      [projectId, recipientId]
    );

    if (existingMember.rowCount) {
      return NextResponse.json(
        { message: "This user is already a project member" },
        { status: 409 }
      );
    }

    // 4. Check existing pending invitation
    const existingInvitation = await pool.query(
      `
      SELECT id
      FROM project_invitations
      WHERE project_id = $1
        AND LOWER(email) = LOWER($2)
        AND status = 'pending'
        AND expires_at > NOW()
      LIMIT 1
      `,
      [projectId, recipient.email]
    );

    if (existingInvitation.rowCount) {
      return NextResponse.json(
        { message: "An invitation is already pending for this user" },
        { status: 409 }
      );
    }

    // 5. Generate secure invitation token
    const token = randomBytes(32).toString("hex");

    const tokenHash = createHash("sha256")
      .update(token)
      .digest("hex");

    // 6. Create invitation
    const { rows } = await pool.query(
      `
      INSERT INTO project_invitations (
        project_id,
        email,
        role,
        token_hash,
        invited_by,
        status
      )
      VALUES (
        $1,
        LOWER($2),
        'member',
        $3,
        $4,
        'pending'
      )
      RETURNING
        id,
        project_id,
        email,
        role,
        status,
        created_at,
        expires_at
      `,
      [
        projectId,
        recipient.email,
        tokenHash,
        session.id
      ]
    );

    return NextResponse.json(
      {
        message: "Invitation sent successfully",
        invitation: rows[0]
      },
      { status: 201 }
    );

  } catch (error: any) {
    if (error.code === "23505") {
      return NextResponse.json(
        { message: "An invitation is already pending" },
        { status: 409 }
      );
    }

   

    return NextResponse.json(
      { message: "Failed to send invitation" },
      { status: 500 }
    );
  }
}
