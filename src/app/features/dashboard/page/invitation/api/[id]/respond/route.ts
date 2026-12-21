
import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { isLoggedIn } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const client = await pool.connect();
  let transactionStarted = false;

  try {
    const session = await isLoggedIn();

    if (!session?.id) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;
    const body = await req.json();
    const action = body.action;

    if (!["accept", "reject"].includes(action)) {
      return NextResponse.json(
        { message: "Invalid action" },
        { status: 400 }
      );
    }

    const userResult = await client.query(
      `
      SELECT id, email, fullname
      FROM users
      WHERE id = $1
      `,
      [session.id]
    );

    const currentUser = userResult.rows[0];

    if (!currentUser?.email) {
      return NextResponse.json(
        { message: "User not found" },
        { status: 404 }
      );
    }

    await client.query("BEGIN");
    transactionStarted = true;

    // 1. Find invitation and lock it
    const invitationResult = await client.query(
      `
      SELECT *
      FROM project_invitations
      WHERE id = $1
        AND LOWER(email) = LOWER($2)
      FOR UPDATE
      `,
      [id, currentUser.email]
    );

    const invitation = invitationResult.rows[0];

    if (!invitation) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return NextResponse.json(
        { message: "Invitation not found" },
        { status: 404 }
      );
    }

    if (invitation.status !== "pending") {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return NextResponse.json(
        { message: "Invitation has already been processed" },
        { status: 409 }
      );
    }

    // 2. Check expiration
    if (new Date(invitation.expires_at) <= new Date()) {
      await client.query(
        `
        UPDATE project_invitations
        SET status = 'expired'
        WHERE id = $1
        `,
        [id]
      );

      await client.query("COMMIT");
      transactionStarted = false;

      return NextResponse.json(
        { message: "Invitation has expired" },
        { status: 410 }
      );
    }

    // ==========================================
    // ACCEPT INVITATION
    // ==========================================

    if (action === "accept") {
      // 3. Get project information
      const projectResult = await client.query(
        `
        SELECT
          id,
          name,
          organization_id,
          owner_id
        FROM projects
        WHERE id = $1
        `,
        [invitation.project_id]
      );

      const project = projectResult.rows[0];

      if (!project?.organization_id) {
        await client.query("ROLLBACK");
        transactionStarted = false;

        return NextResponse.json(
          { message: "Project organization not found" },
          { status: 404 }
        );
      }

      const organizationId = project.organization_id;

      // 4. Check organization membership
      const existingOrganizationMember = await client.query(
        `
        SELECT 1
        FROM organization_members
        WHERE organization_id = $1
          AND user_id = $2
        LIMIT 1
        `,
        [organizationId, session.id]
      );

      // 5. Add to organization
      if (existingOrganizationMember.rows.length === 0) {
        await client.query(
          `
          INSERT INTO organization_members (
            organization_id,
            user_id,
            role
          )
          VALUES ($1, $2, 'member')
          `,
          [organizationId, session.id]
        );
      }

      // 6. Check project membership
      const existingProjectMember = await client.query(
        `
        SELECT 1
        FROM project_members
        WHERE project_id = $1
          AND user_id = $2
        LIMIT 1
        `,
        [invitation.project_id, session.id]
      );

      // 7. Add to project
      if (existingProjectMember.rows.length === 0) {
        await client.query(
          `
          INSERT INTO project_members (
            organization_id,
            project_id,
            user_id,
            role
          )
          VALUES ($1, $2, $3, 'member')
          `,
          [
            organizationId,
            invitation.project_id,
            session.id,
          ]
        );
      }

      // 8. Update invitation
      await client.query(
        `
        UPDATE project_invitations
        SET
          status = 'accepted',
          accepted_at = NOW()
        WHERE id = $1
        `,
        [id]
      );

      // ==========================================
      // 9. NOTIFY PROJECT OWNER AND ADMINS
      // ==========================================

      const adminsResult = await client.query(
        `
        SELECT DISTINCT recipients.user_id
        FROM (
          -- Project owner
          SELECT p.owner_id AS user_id
          FROM projects p
          WHERE p.id = $1
            AND p.owner_id IS NOT NULL

          UNION

          -- Project admins
          SELECT pm.user_id
          FROM project_members pm
          WHERE pm.project_id = $1
            AND pm.role IN ('admin', 'owner')
        ) AS recipients
        WHERE recipients.user_id <> $2
        `,
        [invitation.project_id, session.id]
      );

      const projectUrl =
        `/features/dashboard/page/projects/${invitation.project_id}`;

      const title = "New project member";

      const message =
        `${currentUser.fullname || currentUser.email} accepted your invitation and joined the project "${project.name}".`;

      // 10. Create notification for each admin
      
      // 10. Create notification for each admin
      for (const admin of adminsResult.rows) {
        await client.query(
          `
          INSERT INTO notifications (
            user_id,
            actor_id,
            category,
            title,
            message,
            href,
            entity_type,
            entity_id,
            is_read
          )
          VALUES (
            $1,
            $2,
            $3,
            $4,
            $5,
            $6,
            $7,
            $8,
            FALSE
          )
          `,
          [
            admin.user_id,
            session.id,
            "project_member_joined",
            title,
            message,
            projectUrl,
            "project",
            invitation.project_id,
          ]
        );
      }
    }

    // ==========================================
    // REJECT INVITATION
    // ==========================================

    if (action === "reject") {
      await client.query(
        `
        UPDATE project_invitations
        SET
          status = 'rejected',
          rejected_at = NOW()
        WHERE id = $1
        `,
        [id]
      );
    }

    // 11. Commit everything
    await client.query("COMMIT");
    transactionStarted = false;

    return NextResponse.json({
      message:
        action === "accept"
          ? "Invitation accepted successfully"
          : "Invitation rejected successfully",
    });

  } catch (error: any) {
    if (transactionStarted) {
      await client.query("ROLLBACK");
    }

    console.error("RESPOND INVITATION DATABASE ERROR:", {
      message: error.message,
      code: error.code,
      detail: error.detail,
      constraint: error.constraint,
    });

    return NextResponse.json(
      {
        message: error.message || "Failed to respond to invitation",
        code: error.code,
      },
      { status: 500 }
    );

  } finally {
    client.release();
  }
}
