
import { NextRequest, NextResponse } from "next/server";
import { createHash, randomBytes } from "crypto";

import { pool } from "@/lib/db";
import { getCurrentUser } from "@/lib/user";

export async function POST(req: NextRequest) {
  const client = await pool.connect();

  let transactionStarted = false;

  try {
    // 1. Authentication
    const user = await getCurrentUser();

    if (!user?.id) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const userId = user.id;

    // 2. Request body
    const {
      name,
      description,
      organizationId,
      memberIds = [],
      startDate = null,
      endDate = null,
    } = await req.json();

    // 3. Validate project name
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

    // 4. Validate organization ID
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (
      typeof organizationId !== "string" ||
      !uuidRegex.test(organizationId)
    ) {
      return NextResponse.json(
        { message: "Invalid organization ID" },
        { status: 400 }
      );
    }

    // 5. Validate description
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

    // 6. Validate member IDs
    if (!Array.isArray(memberIds)) {
      return NextResponse.json(
        { message: "memberIds must be an array" },
        { status: 400 }
      );
    }

    const uniqueMemberIds: string[] = [
      ...new Set(memberIds),
    ];

    if (
      uniqueMemberIds.some(
        (id) =>
          typeof id !== "string" ||
          !uuidRegex.test(id)
      )
    ) {
      return NextResponse.json(
        { message: "Invalid member ID" },
        { status: 400 }
      );
    }

    // Creator is added automatically
    const selectedMemberIds = uniqueMemberIds.filter(
      (id) => id !== userId
    );

    // 7. Validate dates
   const isValidDate = (value: unknown): value is string => {
  if (typeof value !== "string") return false;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
};

    if (
      startDate !== null &&
      startDate !== "" &&
      !isValidDate(startDate)
    ) {
      return NextResponse.json(
        { message: "Invalid start date" },
        { status: 400 }
      );
    }

    if (
      endDate !== null &&
      endDate !== "" &&
      !isValidDate(endDate)
    ) {
      return NextResponse.json(
        { message: "Invalid deadline" },
        { status: 400 }
      );
    }

    const normalizedStartDate = startDate || null;
    const normalizedEndDate = endDate || null;

    if (
      normalizedStartDate &&
      normalizedEndDate &&
      normalizedEndDate < normalizedStartDate
    ) {
      return NextResponse.json(
        {
          message:
            "Deadline cannot be earlier than start date",
        },
        { status: 400 }
      );
    }

    // 8. Start transaction
    await client.query("BEGIN");
    transactionStarted = true;

    // 9. Check organization permissions
    const organizationCheck = await client.query(
      `
      SELECT role
      FROM organization_members
      WHERE organization_id = $1
        AND user_id = $2
      LIMIT 1
      `,
      [organizationId, userId]
    );

    if (
      organizationCheck.rows.length === 0 ||
      !["owner", "admin"].includes(
        organizationCheck.rows[0].role
      )
    ) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return NextResponse.json(
        {
          message:
            "You don't have permission to create projects",
        },
        { status: 403 }
      );
    }

    // 10. Find selected users
    // IMPORTANT: Do not require them to be organization members.
    let selectedUsers: {
      id: string;
      email: string;
    }[] = [];

    if (selectedMemberIds.length > 0) {
      const usersResult = await client.query(
        `
        SELECT
          id,
          email
        FROM users
        WHERE id = ANY($1::uuid[])
        `,
        [selectedMemberIds]
      );

      if (
        usersResult.rows.length !== selectedMemberIds.length
      ) {
        await client.query("ROLLBACK");
        transactionStarted = false;

        return NextResponse.json(
          {
            message:
              "One or more selected users do not exist",
          },
          { status: 400 }
        );
      }

      selectedUsers = usersResult.rows;
    }

    // 11. Add selected users to organization if necessary
    // Existing memberships will not be duplicated.
    for (const selectedUser of selectedUsers) {
      await client.query(
        `
        INSERT INTO organization_members (
          organization_id,
          user_id,
          role
        )
        VALUES ($1, $2, 'member')
        ON CONFLICT DO NOTHING
        `,
        [
          organizationId,
          selectedUser.id,
        ]
      );
    }

    // 12. Create project
    const projectResult = await client.query(
      `
      INSERT INTO projects (
        organization_id,
        owner_id,
        name,
        description,
        start_date,
        end_date
      )
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
      `,
      [
        organizationId,
        userId,
        name.trim(),
        description?.trim() || null,
        normalizedStartDate,
        normalizedEndDate,
      ]
    );

    const project = projectResult.rows[0];

    // 13. Add creator as project admin
    await client.query(
      `
      INSERT INTO project_members (
        project_id,
        organization_id,
        user_id,
        role
      )
      VALUES ($1, $2, $3, 'admin')
      `,
      [
        project.id,
        organizationId,
        userId,
      ]
    );

    // 14. Create project invitations
    let invitationsSent = 0;

    for (const selectedUser of selectedUsers) {
      if (!selectedUser.email) continue;

      const rawToken = randomBytes(32).toString("hex");

      const tokenHash = createHash("sha256")
        .update(rawToken)
        .digest("hex");

      await client.query(
        `
        INSERT INTO project_invitations (
          project_id,
          email,
          role,
          token_hash,
          invited_by,
          status
        )
        VALUES ($1, $2, 'member', $3, $4, 'pending')
        `,
        [
          project.id,
          selectedUser.email,
          tokenHash,
          userId,
        ]
      );

      invitationsSent++;
    }

    // 15. Commit transaction
    await client.query("COMMIT");
    transactionStarted = false;

    return NextResponse.json(
      {
        message: "Project created successfully",
        project,
        invitationsSent,
        membersAdded: 1,
        organizationMembersAdded: selectedUsers.length,
      },
      { status: 201 }
    );

  } catch (error: any) {
    if (transactionStarted) {
      await client.query("ROLLBACK");
      transactionStarted = false;
    }

    console.error("CREATE PROJECT ERROR:", {
      message: error.message,
      code: error.code,
      detail: error.detail,
      constraint: error.constraint,
    });

    return NextResponse.json(
      {
        message: "Error creating project",
        error:
          error instanceof Error
            ? error.message
            : "Unknown error",
      },
      { status: 500 }
    );

  } finally {
    client.release();
  }
}
