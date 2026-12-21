
import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { isLoggedIn } from "@/lib/auth";
import { createNotification } from "@/lib/notification";

type RouteContext = {
  params: Promise<{
    taskId: string;
  }>;
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function PATCH(
  request: NextRequest,
  { params }: RouteContext
) {
  const client = await pool.connect();
  let transactionStarted = false;

  try {
    // 1. Authentication
    const session = await isLoggedIn();

    if (!session?.id) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    // 2. Validate task ID
    const { taskId } = await params;

    if (!UUID_REGEX.test(taskId)) {
      return NextResponse.json(
        { message: "Invalid task ID" },
        { status: 400 }
      );
    }

    // 3. Validate request body
    const body = await request.json();
    const { decision, comment } = body;

    if (
      !["approved", "changes_requested"].includes(decision)
    ) {
      return NextResponse.json(
        { message: "Invalid review decision" },
        { status: 400 }
      );
    }

    if (
      comment !== undefined &&
      comment !== null &&
      typeof comment !== "string"
    ) {
      return NextResponse.json(
        { message: "Invalid comment" },
        { status: 400 }
      );
    }

    const cleanComment =
      typeof comment === "string" ? comment.trim() : "";

    if (
      decision === "changes_requested" &&
      !cleanComment
    ) {
      return NextResponse.json(
        {
          message:
            "A comment is required when requesting changes",
        },
        { status: 400 }
      );
    }

    if (cleanComment.length > 3000) {
      return NextResponse.json(
        { message: "Comment is too long" },
        { status: 400 }
      );
    }

    // 4. Start transaction
    await client.query("BEGIN");
    transactionStarted = true;

    // 5. Get task and lock it
    const taskResult = await client.query(
      `
      SELECT
        t.id,
        t.project_id,
        t.status,
        t.title,
        t.assigned_to,
        p.owner_id
      FROM tasks t
      INNER JOIN projects p
        ON p.id = t.project_id
      WHERE t.id = $1
      FOR UPDATE OF t
      `,
      [taskId]
    );

    if (taskResult.rowCount === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return NextResponse.json(
        { message: "Task not found" },
        { status: 404 }
      );
    }

    const task = taskResult.rows[0];

    // 6. Check reviewer permissions
    const permissionResult = await client.query(
      `
      SELECT
        p.owner_id,
        EXISTS (
          SELECT 1
          FROM project_members pm
          WHERE pm.project_id = p.id
            AND pm.user_id = $2
            AND pm.role = 'admin'
        ) AS is_admin
      FROM projects p
      WHERE p.id = $1
      `,
      [task.project_id, session.id]
    );

    const permission = permissionResult.rows[0];

    if (!permission) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return NextResponse.json(
        { message: "Project not found" },
        { status: 404 }
      );
    }

    const isOwner = permission.owner_id === session.id;
    const isAdmin = permission.is_admin === true;

    if (!isOwner && !isAdmin) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return NextResponse.json(
        {
          message:
            "You do not have permission to review this task",
        },
        { status: 403 }
      );
    }

    // 7. Check task status
    if (task.status !== "in_review") {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return NextResponse.json(
        { message: "This task is not waiting for review" },
        { status: 409 }
      );
    }

    // 8. Determine next status
    const nextStatus =
      decision === "approved"
        ? "done"
        : "changes_requested";

    // 9. Update task
    const updatedResult = await client.query(
      `
     UPDATE tasks
SET
  status = $2::varchar,
  reviewed_by = $3,
  completed_at = CASE
    WHEN $2::varchar = 'done' THEN NOW()
    ELSE NULL
  END
WHERE id = $1
      `,
      [
        taskId,
        nextStatus,
        session.id,
      ]
    );

    const updatedTask = updatedResult.rows[0];

    // 10. Save review record
    await client.query(
      `
      INSERT INTO task_reviews (
        task_id,
        reviewer_id,
        decision,
        comment
      )
      VALUES ($1, $2, $3, $4)
      `,
      [
        taskId,
        session.id,
        decision,
        cleanComment || null,
      ]
    );

    // 11. Save task activity
    await client.query(
      `
      INSERT INTO task_activities (
        task_id,
        actor_id,
        action,
        old_value,
        new_value
      )
      VALUES ($1, $2, $3, $4::jsonb, $5::jsonb)
      `,
      [
        taskId,
        session.id,
        "status_changed",
        JSON.stringify({
          status: task.status,
        }),
        JSON.stringify({
          status: nextStatus,
          decision,
          comment: cleanComment || null,
        }),
      ]
    );

    // 12. Notify task assignee
    if (
      task.assigned_to &&
      task.assigned_to !== session.id
    ) {
      const isApproved = decision === "approved";

      await createNotification(client, {
        userId: task.assigned_to,
        actorId: session.id,
        category: "my_tasks",
        title: isApproved
          ? "Task approved"
          : "Changes requested",
        message: isApproved
          ? `Your task "${task.title}" has been approved.`
          : `Changes were requested for "${task.title}": ${cleanComment}`,
        href: "/features/dashboard/page/tasks",
        entityType: "task",
        entityId: task.id,
      });
    }

    // 13. Mark this reviewer's review notification as read
    await client.query(
      `
      UPDATE notifications
      SET is_read = TRUE
      WHERE user_id = $1
        AND entity_type = 'task'
        AND entity_id = $2
        AND category = 'task_reviews'
        AND is_read = FALSE
      `,
      [session.id, task.id]
    );

    // 14. Commit transaction
    await client.query("COMMIT");
    transactionStarted = false;

    return NextResponse.json({
      message:
        decision === "approved"
          ? "Task approved successfully"
          : "Changes requested successfully",
      task: updatedTask,
    });
  } catch (error) {
    if (transactionStarted) {
      await client.query("ROLLBACK");
      transactionStarted = false;
    }

    console.error("TASK REVIEW PATCH ERROR:", error);

    return NextResponse.json(
      { message: "Failed to review task" },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}
