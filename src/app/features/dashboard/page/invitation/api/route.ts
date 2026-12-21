import { connection } from "next/server";

import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { isLoggedIn } from "@/lib/auth";

export async function GET() {
  await connection();
  try {
    const session = await isLoggedIn();

    if (!session?.id) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { rows } = await pool.query(
      `
      SELECT
        pi.id,
        pi.project_id,
        pi.invited_by AS sender_id,

        recipient.id AS recipient_id,

        pi.email AS recipient_email,
        pi.status,
        pi.created_at,

        COALESCE(
          pi.accepted_at,
          pi.rejected_at
        ) AS responded_at,

        p.name AS project_name,

        sender.fullname AS sender_name,
        sender.email AS sender_email,

        recipient.fullname AS recipient_name,

        pm.role AS project_role,

        CASE
          WHEN pi.invited_by = $1 THEN 'sent'
          ELSE 'received'
        END AS direction

      FROM project_invitations pi

      INNER JOIN projects p
        ON p.id = pi.project_id

      INNER JOIN users sender
        ON sender.id = pi.invited_by

      INNER JOIN users current_account
        ON current_account.id = $1

      LEFT JOIN users recipient
        ON LOWER(recipient.email) = LOWER(pi.email)

      LEFT JOIN project_members pm
        ON pm.project_id = pi.project_id
        AND pm.user_id = recipient.id

      WHERE
        (
          pi.invited_by = $1
          OR LOWER(pi.email) = LOWER(current_account.email)
        )
        AND (
          pi.status IS DISTINCT FROM 'accepted'
          OR pm.user_id IS NOT NULL
        )

      ORDER BY pi.created_at DESC
      `,
      [session.id]
    );

    return NextResponse.json({
      invitations: rows,
    });
  } catch (error) {
    console.error("GET INVITATIONS ERROR:", error);

    return NextResponse.json(
      { message: "Failed to load invitations" },
      { status: 500 }
    );
  }
}
