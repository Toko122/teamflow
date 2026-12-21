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
        t.*,

        p.name AS project_name,
        p.description AS project_description,
        p.organization_id,

        o.name AS organization_name,

        creator.fullname AS creator_name,

        reviewer.fullname AS reviewer_name,

        latest_review.decision AS review_decision,
        latest_review.comment AS review_comment,
        latest_review.created_at AS review_created_at,
        latest_review.reviewer_id AS review_reviewer_id,
        latest_review.reviewer_name AS review_reviewer_name

      FROM tasks t

      INNER JOIN projects p
        ON p.id = t.project_id

      LEFT JOIN organizations o
        ON o.id = p.organization_id

      LEFT JOIN users creator
        ON creator.id = t.created_by

      LEFT JOIN users reviewer
        ON reviewer.id = t.reviewed_by

      LEFT JOIN LATERAL (
        SELECT
          tr.decision,
          tr.comment,
          tr.created_at,
          tr.reviewer_id,
          review_user.fullname AS reviewer_name

        FROM task_reviews tr

        LEFT JOIN users review_user
          ON review_user.id = tr.reviewer_id

        WHERE tr.task_id = t.id

        ORDER BY tr.created_at DESC

        LIMIT 1
      ) latest_review ON TRUE

      WHERE t.assigned_to = $1

      ORDER BY
        p.name ASC,
        t.position ASC,
        t.created_at DESC
      `,
      [session.id]
    );

    return NextResponse.json(
      {
        message: "My tasks fetched successfully",
        tasks: rows,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET MY TASKS ERROR:", error);

    return NextResponse.json(
      { message: "Failed to fetch tasks" },
      { status: 500 }
    );
  }
}
