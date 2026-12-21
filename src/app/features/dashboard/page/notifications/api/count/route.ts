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

    const result = await pool.query(
      `
      SELECT
        COUNT(*) FILTER (
          WHERE category = 'my_tasks'
            AND is_read = FALSE
        )::int AS my_tasks,

        COUNT(*) FILTER (
          WHERE category = 'task_reviews'
            AND is_read = FALSE
        )::int AS task_reviews

      FROM notifications
      WHERE user_id = $1
      `,
      [session.id]
    );

    return NextResponse.json({
      counts: {
        myTasks: result.rows[0].my_tasks,
        taskReviews: result.rows[0].task_reviews,
      },
    });
  } catch (error) {
    console.error("NOTIFICATION COUNT ERROR:", error);

    return NextResponse.json(
      { message: "Failed to fetch notification counts" },
      { status: 500 }
    );
  }
}