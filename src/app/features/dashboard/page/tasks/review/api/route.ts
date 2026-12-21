import { connection } from "next/server";
import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { isLoggedIn } from "@/lib/auth";

export async function GET() {
  await connection();
  try {
    const session = await isLoggedIn();

    if (!session) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const result = await pool.query(
      `
      SELECT
        t.id,
        t.project_id,
        t.title,
        t.description,
        t.submission_description,
        t.priority,
        t.status,
        t.due_date,
        t.created_at,
        t.submission_created_at,
        t.submission_created_at AS submitted_at,

        p.name AS project_name,
        o.name AS organization_name,

        t.assigned_to AS assignee_id,
        assignee.email AS assignee_email,

        submitter.email AS submitter_email,

        creator.fullname AS creator_name

      FROM tasks t

      INNER JOIN projects p
        ON p.id = t.project_id

      LEFT JOIN organizations o
        ON o.id = p.organization_id

      LEFT JOIN users assignee
        ON assignee.id = t.assigned_to

      LEFT JOIN users submitter
        ON submitter.id = t.assigned_to

      LEFT JOIN users creator
        ON creator.id = t.created_by

      WHERE
        t.status = 'in_review'
        AND (
          p.owner_id = $1
          OR EXISTS (
            SELECT 1
            FROM project_members pm
            WHERE
              pm.project_id = p.id
              AND pm.user_id = $1
              AND pm.role IN ('admin', 'owner')
          )
        )

      ORDER BY
        t.submission_created_at ASC NULLS LAST,
        t.created_at DESC
      `,
      [session.id]
    );

    return NextResponse.json({
      tasks: result.rows,
    });
  } catch (error) {
    console.error("REVIEW QUEUE GET ERROR:", error);

    return NextResponse.json(
      { message: "Failed to load review tasks" },
      { status: 500 }
    );
  }
}