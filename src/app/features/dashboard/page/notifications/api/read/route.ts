import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { isLoggedIn } from "@/lib/auth";

export async function PATCH(request: NextRequest) {
  try {
    const session = await isLoggedIn();

    if (!session?.id) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { category } = body;

    if (!["my_tasks", "task_reviews"].includes(category)) {
      return NextResponse.json(
        { message: "Invalid notification category" },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `
      UPDATE notifications
      SET is_read = TRUE
      WHERE user_id = $1
        AND category = $2
        AND is_read = FALSE
      RETURNING id
      `,
      [session.id, category]
    );

    return NextResponse.json({
      message: "Notifications marked as read",
      updated: result.rowCount ?? 0,
    });
  } catch (error) {
    console.error("MARK NOTIFICATIONS READ ERROR:", error);

    return NextResponse.json(
      { message: "Failed to mark notifications as read" },
      { status: 500 }
    );
  }
}