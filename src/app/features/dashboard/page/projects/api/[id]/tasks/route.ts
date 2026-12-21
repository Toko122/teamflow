import { connection } from "next/server";

import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { isLoggedIn } from "@/lib/auth";
import { createNotification } from "@/lib/notification";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const allowedPriorities = ["low", "medium", "high", "urgent"];

const allowedStatuses = [
  "backlog",
  "todo",
  "in_progress",
  "in_review",
  "changes_requested",
  "done",
];

// FIX: UUID-ის ყველა ჯგუფის სწორი სიგრძე
const isUuid = (value: unknown): value is string =>
  typeof value === "string" &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value
  );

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

const normalizeNullableString = (value: unknown): unknown => {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  return value;
};

// ==========================================
// GET PROJECT TASKS
// ==========================================

export async function GET(
  req: NextRequest,
  { params }: RouteContext
) {
  await connection();
  try {
    const { id: projectId } = await params;

    console.log("\n========== GET PROJECT TASKS ==========");
    console.log("[TASKS GET] URL:", req.url);
    console.log("[TASKS GET] Project ID:", projectId);
    console.log("[TASKS GET] ID length:", projectId?.length);
    console.log("[TASKS GET] UUID valid:", isUuid(projectId));

    if (!isUuid(projectId)) {
      console.error("[TASKS GET] Invalid project ID:", projectId);

      return NextResponse.json(
        {
          message: "Invalid project ID",
          debug: {
  receivedId: projectId,
  receivedType: typeof projectId,
  uuidValid: false,
},
        },
        { status: 400 }
      );
    }

    const session = await isLoggedIn();

    console.log("[TASKS GET] Session user:", session?.id ?? null);

    if (!session?.id) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const accessResult = await pool.query(
      `
      SELECT
        p.id,
        CASE
          WHEN p.owner_id = $2::uuid THEN 'owner'
          ELSE COALESCE(pm.role, om.role, 'member')
        END AS role
      FROM projects p

      LEFT JOIN project_members pm
        ON pm.project_id = p.id
        AND pm.user_id = $2::uuid

      LEFT JOIN organization_members om
        ON om.organization_id = p.organization_id
        AND om.user_id = $2::uuid

      WHERE p.id = $1::uuid
        AND (
          p.owner_id = $2::uuid
          OR pm.user_id = $2::uuid
          OR om.user_id = $2::uuid
        )
      `,
      [projectId, session.id]
    );

    console.log(
      "[TASKS GET] Access rows:",
      accessResult.rowCount
    );

    if (accessResult.rowCount === 0) {
      return NextResponse.json(
        { message: "Project not found or access denied" },
        { status: 404 }
      );
    }

    const { rows } = await pool.query(
      `
      SELECT
        t.*,
        assigned.fullname AS assigned_name,
        assigned.email AS assigned_email,
        creator.fullname AS creator_name,
        reviewer.fullname AS reviewer_name
      FROM tasks t

      LEFT JOIN users assigned
        ON assigned.id = t.assigned_to

      LEFT JOIN users creator
        ON creator.id = t.created_by

      LEFT JOIN users reviewer
        ON reviewer.id = t.reviewed_by

      WHERE t.project_id = $1::uuid

      ORDER BY
        t.position ASC,
        t.created_at DESC
      `,
      [projectId]
    );

    console.log("[TASKS GET] Tasks count:", rows.length);
    console.log("[TASKS GET] Successfully loaded:", projectId);
    console.log("========================================\n");

    return NextResponse.json(
      {
        message: "Tasks fetched successfully",
        tasks: rows,
        role: accessResult.rows[0].role,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("\n========== GET PROJECT TASKS ERROR ==========");
    console.error(error);
    console.error("==============================================\n");

    return NextResponse.json(
      { message: "Failed to fetch tasks" },
      { status: 500 }
    );
  }
}

// ==========================================
// CREATE TASK
// ==========================================

export async function POST(
  req: NextRequest,
  { params }: RouteContext
) {
  const client = await pool.connect();
  let transactionStarted = false;

  try {
    const { id: projectId } = await params;

    console.log("\n========== CREATE PROJECT TASK ==========");
    console.log("[TASK POST] URL:", req.url);
    console.log("[TASK POST] Project ID:", projectId);
    console.log("[TASK POST] UUID valid:", isUuid(projectId));

    const session = await isLoggedIn();

    if (!session?.id) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    if (!isUuid(projectId)) {
      console.error("[TASK POST] Invalid project ID:", projectId);

      return NextResponse.json(
        { message: "Invalid project ID" },
        { status: 400 }
      );
    }

    let body: Record<string, unknown>;

    try {
      const parsedBody: unknown = await req.json();

      if (
        !parsedBody ||
        typeof parsedBody !== "object" ||
        Array.isArray(parsedBody)
      ) {
        return NextResponse.json(
          { message: "Invalid request body" },
          { status: 400 }
        );
      }

      body = parsedBody as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        { message: "Invalid request body" },
        { status: 400 }
      );
    }

    console.log("[TASK POST] Request body:", body);

    const title = body.title;
    const description = body.description;
    const priority = body.priority ?? "medium";

    const assignedTo = normalizeNullableString(body.assignedTo);
    const dueDate = normalizeNullableString(body.dueDate);

    if (
      typeof title !== "string" ||
      !title.trim() ||
      title.trim().length > 200
    ) {
      return NextResponse.json(
        { message: "Title is required (maximum 200 characters)" },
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

    if (
      typeof priority !== "string" ||
      !allowedPriorities.includes(priority)
    ) {
      return NextResponse.json(
        { message: "Invalid priority" },
        { status: 400 }
      );
    }

    if (assignedTo !== null && !isUuid(assignedTo)) {
      return NextResponse.json(
        { message: "Invalid assigned user" },
        { status: 400 }
      );
    }

    if (dueDate !== null && !isValidDate(dueDate)) {
      return NextResponse.json(
        { message: "Invalid due date" },
        { status: 400 }
      );
    }

    await client.query("BEGIN");
    transactionStarted = true;

    const accessResult = await client.query(
      `
      SELECT
        p.id,
        CASE
          WHEN p.owner_id = $2::uuid THEN 'owner'
          ELSE COALESCE(pm.role, om.role, 'member')
        END AS role

      FROM projects p

      LEFT JOIN project_members pm
        ON pm.project_id = p.id
        AND pm.user_id = $2::uuid

      LEFT JOIN organization_members om
        ON om.organization_id = p.organization_id
        AND om.user_id = $2::uuid

      WHERE p.id = $1::uuid
        AND (
          p.owner_id = $2::uuid
          OR pm.user_id = $2::uuid
          OR om.user_id = $2::uuid
        )

      FOR UPDATE OF p
      `,
      [projectId, session.id]
    );

    if (accessResult.rowCount === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return NextResponse.json(
        { message: "Project not found or access denied" },
        { status: 404 }
      );
    }

    const role = accessResult.rows[0].role;

    console.log("[TASK POST] User role:", role);

    if (!["owner", "admin"].includes(role)) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return NextResponse.json(
        { message: "You do not have permission to create tasks" },
        { status: 403 }
      );
    }

    if (assignedTo !== null) {
      const memberResult = await client.query(
        `
        SELECT 1
        FROM projects p
        WHERE p.id = $1::uuid
          AND (
            p.owner_id = $2::uuid
            OR EXISTS (
              SELECT 1
              FROM project_members pm
              WHERE pm.project_id = p.id
                AND pm.user_id = $2::uuid
            )
          )
        `,
        [projectId, assignedTo]
      );

      if (memberResult.rowCount === 0) {
        await client.query("ROLLBACK");
        transactionStarted = false;

        return NextResponse.json(
          { message: "Assigned user is not a project member" },
          { status: 400 }
        );
      }
    }

    const positionResult = await client.query(
      `
      SELECT COALESCE(MAX(position), -1) + 1 AS next_position
      FROM tasks
      WHERE project_id = $1::uuid
      `,
      [projectId]
    );

    const position = Number(positionResult.rows[0].next_position);

    const taskResult = await client.query(
      `
      INSERT INTO tasks (
        project_id,
        title,
        description,
        priority,
        assigned_to,
        created_by,
        due_date,
        position
      )
      VALUES (
        $1::uuid,
        $2::varchar,
        $3::text,
        $4::varchar,
        $5::uuid,
        $6::uuid,
        $7::date,
        $8::integer
      )
      RETURNING *
      `,
      [
        projectId,
        title.trim(),
        typeof description === "string"
          ? description.trim() || null
          : null,
        priority,
        assignedTo,
        session.id,
        dueDate,
        position,
      ]
    );

    const task = taskResult.rows[0];

    await client.query(
      `
      INSERT INTO task_activities (
        task_id,
        actor_id,
        action,
        new_value
      )
      VALUES (
        $1::uuid,
        $2::uuid,
        $3::varchar,
        $4::jsonb
      )
      `,
      [
        task.id,
        session.id,
        "created",
        JSON.stringify({
          title: task.title,
          status: task.status,
          priority: task.priority,
          assigned_to: task.assigned_to,
          due_date: task.due_date,
        }),
      ]
    );

    if (
      assignedTo !== null &&
      typeof assignedTo === "string" &&
      assignedTo !== session.id
    ) {
      await createNotification(client, {
        userId: assignedTo,
        actorId: session.id,
        category: "my_tasks",
        title: "New task assigned",
        message: `You have been assigned a new task: "${task.title}".`,
        href: "/features/dashboard/page/tasks",
        entityType: "task",
        entityId: task.id,
      });
    }

    await client.query("COMMIT");
    transactionStarted = false;

    console.log("[TASK POST] Created task:", task.id);
    console.log("========================================\n");

    return NextResponse.json(
      {
        message: "Task created successfully",
        task,
      },
      { status: 201 }
    );

  } catch (error) {
    if (transactionStarted) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("[TASK POST] Rollback error:", rollbackError);
      }
    }

    console.error("\n========== CREATE TASK ERROR ==========");
    console.error(error);
    console.error("=======================================\n");

    return NextResponse.json(
      { message: "Failed to create task" },
      { status: 500 }
    );

  } finally {
    client.release();
  }
}

// ==========================================
// UPDATE TASK
// ==========================================

export async function PATCH(
  req: NextRequest,
  { params }: RouteContext
) {
  const client = await pool.connect();
  let transactionStarted = false;

  try {
    const { id: projectId } = await params;

    console.log("\n========== UPDATE PROJECT TASK ==========");
    console.log("[TASK PATCH] URL:", req.url);
    console.log("[TASK PATCH] Project ID:", projectId);
    console.log("[TASK PATCH] UUID valid:", isUuid(projectId));

    const session = await isLoggedIn();

    if (!session?.id) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    if (!isUuid(projectId)) {
      console.error("[TASK PATCH] Invalid project ID:", projectId);

      return NextResponse.json(
        { message: "Invalid project ID" },
        { status: 400 }
      );
    }

    let body: Record<string, unknown>;

    try {
      const parsedBody: unknown = await req.json();

      if (
        !parsedBody ||
        typeof parsedBody !== "object" ||
        Array.isArray(parsedBody)
      ) {
        return NextResponse.json(
          { message: "Invalid request body" },
          { status: 400 }
        );
      }

      body = parsedBody as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        { message: "Invalid request body" },
        { status: 400 }
      );
    }

    console.log("[TASK PATCH] Request body:", body);

    const taskId = body.taskId;
    const title = body.title;
    const description = body.description;
    const priority = body.priority;
    const status = body.status;

    const hasTitle = Object.prototype.hasOwnProperty.call(body, "title");
    const hasDescription = Object.prototype.hasOwnProperty.call(body, "description");
    const hasPriority = Object.prototype.hasOwnProperty.call(body, "priority");
    const hasAssignedTo = Object.prototype.hasOwnProperty.call(body, "assignedTo");
    const hasDueDate = Object.prototype.hasOwnProperty.call(body, "dueDate");
    const hasStatus = Object.prototype.hasOwnProperty.call(body, "status");

    const assignedTo = hasAssignedTo
      ? normalizeNullableString(body.assignedTo)
      : undefined;

    const dueDate = hasDueDate
      ? normalizeNullableString(body.dueDate)
      : undefined;

    if (!isUuid(taskId)) {
      return NextResponse.json(
        { message: "Invalid task ID" },
        { status: 400 }
      );
    }

    if (
      !hasTitle &&
      !hasDescription &&
      !hasPriority &&
      !hasAssignedTo &&
      !hasDueDate &&
      !hasStatus
    ) {
      return NextResponse.json(
        { message: "No changes provided" },
        { status: 400 }
      );
    }

    if (
      hasTitle &&
      (
        typeof title !== "string" ||
        !title.trim() ||
        title.trim().length > 200
      )
    ) {
      return NextResponse.json(
        { message: "Invalid task title" },
        { status: 400 }
      );
    }

    if (
      hasDescription &&
      description !== null &&
      typeof description !== "string"
    ) {
      return NextResponse.json(
        { message: "Invalid description" },
        { status: 400 }
      );
    }

    if (
      hasPriority &&
      (
        typeof priority !== "string" ||
        !allowedPriorities.includes(priority)
      )
    ) {
      return NextResponse.json(
        { message: "Invalid priority" },
        { status: 400 }
      );
    }

    if (
      hasStatus &&
      (
        typeof status !== "string" ||
        !allowedStatuses.includes(status)
      )
    ) {
      return NextResponse.json(
        { message: "Invalid task status" },
        { status: 400 }
      );
    }

    if (
      hasAssignedTo &&
      assignedTo !== null &&
      !isUuid(assignedTo)
    ) {
      return NextResponse.json(
        { message: "Invalid assigned user" },
        { status: 400 }
      );
    }

    if (
      hasDueDate &&
      dueDate !== null &&
      !isValidDate(dueDate)
    ) {
      return NextResponse.json(
        { message: "Invalid due date" },
        { status: 400 }
      );
    }

    await client.query("BEGIN");
    transactionStarted = true;

    const accessResult = await client.query(
      `
      SELECT
        p.id,
        CASE
          WHEN p.owner_id = $2::uuid THEN 'owner'
          ELSE COALESCE(pm.role, om.role, 'member')
        END AS role

      FROM projects p

      LEFT JOIN project_members pm
        ON pm.project_id = p.id
        AND pm.user_id = $2::uuid

      LEFT JOIN organization_members om
        ON om.organization_id = p.organization_id
        AND om.user_id = $2::uuid

      WHERE p.id = $1::uuid
        AND (
          p.owner_id = $2::uuid
          OR pm.user_id = $2::uuid
          OR om.user_id = $2::uuid
        )

      FOR UPDATE OF p
      `,
      [projectId, session.id]
    );

    if (accessResult.rowCount === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return NextResponse.json(
        { message: "Project not found or access denied" },
        { status: 404 }
      );
    }

    const role = accessResult.rows[0].role;

    const canManage = ["owner", "admin"].includes(role);
    const isMember = role === "member";

    console.log("[TASK PATCH] User role:", role);

    if (!canManage && !isMember) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return NextResponse.json(
        { message: "You do not have permission to update tasks" },
        { status: 403 }
      );
    }

    const taskResult = await client.query(
      `
      SELECT *
      FROM tasks
      WHERE id = $1::uuid
        AND project_id = $2::uuid
      FOR UPDATE
      `,
      [taskId, projectId]
    );

    if (taskResult.rowCount === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return NextResponse.json(
        { message: "Task not found" },
        { status: 404 }
      );
    }

    const currentTask = taskResult.rows[0];

    if (isMember) {
      if (currentTask.assigned_to !== session.id) {
        await client.query("ROLLBACK");
        transactionStarted = false;

        return NextResponse.json(
          { message: "You can only update tasks assigned to you" },
          { status: 403 }
        );
      }

      const allowedKeys = ["taskId", "status"];

      const hasForbiddenFields = Object.keys(body).some(
        (key) => !allowedKeys.includes(key)
      );

      if (!hasStatus || hasForbiddenFields) {
        await client.query("ROLLBACK");
        transactionStarted = false;

        return NextResponse.json(
          { message: "Members can only change their task status" },
          { status: 403 }
        );
      }

      const memberTransitions: Record<string, string[]> = {
        todo: ["in_progress"],
        backlog: ["in_progress"],
        in_progress: ["in_review"],
        changes_requested: ["in_progress"],
      };

      const allowedNextStatuses =
        memberTransitions[currentTask.status] ?? [];

      if (
        typeof status !== "string" ||
        !allowedNextStatuses.includes(status)
      ) {
        await client.query("ROLLBACK");
        transactionStarted = false;

        return NextResponse.json(
          {
            message: `You cannot move this task from ${currentTask.status} to ${String(status)}`,
          },
          { status: 400 }
        );
      }
    }

    if (
      canManage &&
      hasAssignedTo &&
      assignedTo !== null
    ) {
      const memberResult = await client.query(
        `
        SELECT 1
        FROM projects p
        WHERE p.id = $1::uuid
          AND (
            p.owner_id = $2::uuid
            OR EXISTS (
              SELECT 1
              FROM project_members pm
              WHERE pm.project_id = p.id
                AND pm.user_id = $2::uuid
            )
          )
        `,
        [projectId, assignedTo]
      );

      if (memberResult.rowCount === 0) {
        await client.query("ROLLBACK");
        transactionStarted = false;

        return NextResponse.json(
          { message: "Assigned user is not a project member" },
          { status: 400 }
        );
      }
    }

    const nextStatus: string =
      hasStatus && typeof status === "string"
        ? status
        : currentTask.status;

    let nextPosition = currentTask.position;

    if (nextStatus !== currentTask.status) {
      const positionResult = await client.query(
        `
        SELECT COALESCE(MAX(position), -1) + 1 AS next_position
        FROM tasks
        WHERE project_id = $1::uuid
          AND status = $2::varchar
          AND id <> $3::uuid
        `,
        [projectId, nextStatus, taskId]
      );

      nextPosition = Number(positionResult.rows[0].next_position);
    }

    const updatedResult = await client.query(
      `
      UPDATE tasks
      SET
        title = $1::varchar,
        description = $2::text,
        priority = $3::varchar,
        assigned_to = $4::uuid,
        due_date = $5::date,
        status = $6::varchar,
        position = $7::integer,

        updated_at = CURRENT_TIMESTAMP,

        completed_at = CASE
          WHEN $6::varchar = 'done'
            THEN COALESCE(completed_at, CURRENT_TIMESTAMP)
          WHEN $6::varchar <> 'done'
            THEN NULL
          ELSE completed_at
        END,

        reviewed_by = CASE
          WHEN $6::varchar = 'in_review'
            THEN NULL
          WHEN $6::varchar IN ('done', 'changes_requested')
            THEN $10::uuid
          ELSE reviewed_by
        END

      WHERE id = $8::uuid
        AND project_id = $9::uuid

      RETURNING *
      `,
      [
        hasTitle && typeof title === "string"
          ? title.trim()
          : currentTask.title,

        hasDescription
          ? (
              typeof description === "string"
                ? description.trim() || null
                : null
            )
          : currentTask.description,

        hasPriority && typeof priority === "string"
          ? priority
          : currentTask.priority,

        hasAssignedTo
          ? assignedTo
          : currentTask.assigned_to,

        hasDueDate
          ? dueDate
          : currentTask.due_date,

        nextStatus,
        nextPosition,
        taskId,
        projectId,
        session.id,
      ]
    );

    const updatedTask = updatedResult.rows[0];

    const action =
      currentTask.status !== updatedTask.status
        ? "status_changed"
        : "updated";

    await client.query(
      `
      INSERT INTO task_activities (
        task_id,
        actor_id,
        action,
        old_value,
        new_value
      )
      VALUES (
        $1::uuid,
        $2::uuid,
        $3::varchar,
        $4::jsonb,
        $5::jsonb
      )
      `,
      [
        taskId,
        session.id,
        action,
        JSON.stringify({
          title: currentTask.title,
          description: currentTask.description,
          priority: currentTask.priority,
          assigned_to: currentTask.assigned_to,
          due_date: currentTask.due_date,
          status: currentTask.status,
        }),
        JSON.stringify({
          title: updatedTask.title,
          description: updatedTask.description,
          priority: updatedTask.priority,
          assigned_to: updatedTask.assigned_to,
          due_date: updatedTask.due_date,
          status: updatedTask.status,
        }),
      ]
    );

    if (
      canManage &&
      hasAssignedTo &&
      typeof assignedTo === "string" &&
      isUuid(assignedTo) &&
      assignedTo !== currentTask.assigned_to &&
      assignedTo !== session.id
    ) {
      await createNotification(client, {
        userId: assignedTo,
        actorId: session.id,
        category: "my_tasks",
        title: "Task assigned to you",
        message: `You have been assigned a task: "${updatedTask.title}".`,
        href: "/features/dashboard/page/tasks",
        entityType: "task",
        entityId: updatedTask.id,
      });
    }

    if (
      currentTask.status !== "in_review" &&
      updatedTask.status === "in_review"
    ) {
      const reviewersResult = await client.query(
        `
        SELECT DISTINCT reviewer_id AS user_id
        FROM (
          SELECT p.owner_id AS reviewer_id
          FROM projects p
          WHERE p.id = $1::uuid

          UNION

          SELECT pm.user_id AS reviewer_id
          FROM project_members pm
          WHERE pm.project_id = $1::uuid
            AND pm.role = 'admin'
        ) reviewers
        WHERE reviewer_id IS NOT NULL
          AND reviewer_id <> $2::uuid
        `,
        [projectId, session.id]
      );

      for (const reviewer of reviewersResult.rows) {
        await createNotification(client, {
          userId: reviewer.user_id,
          actorId: session.id,
          category: "task_reviews",
          title: "Task waiting for review",
          message: `"${updatedTask.title}" is waiting for your review.`,
          href: "/features/dashboard/page/tasks",
          entityType: "task",
          entityId: updatedTask.id,
        });
      }
    }

    if (
      currentTask.status === "in_review" &&
      updatedTask.status !== "in_review"
    ) {
      await client.query(
        `
        UPDATE notifications
        SET is_read = TRUE
        WHERE entity_type = 'task'
          AND entity_id = $1::uuid
          AND category = 'task_reviews'
          AND is_read = FALSE
        `,
        [updatedTask.id]
      );
    }

    await client.query("COMMIT");
    transactionStarted = false;

    console.log("[TASK PATCH] Updated task:", updatedTask.id);
    console.log("=========================================\n");

    return NextResponse.json(
      {
        message: "Task updated successfully",
        task: updatedTask,
      },
      { status: 200 }
    );

  } catch (error) {
    if (transactionStarted) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("[TASK PATCH] Rollback error:", rollbackError);
      }
    }

    console.error("\n========== UPDATE TASK ERROR ==========");
    console.error(error);
    console.error("=======================================\n");

    return NextResponse.json(
      { message: "Failed to update task" },
      { status: 500 }
    );

  } finally {
    client.release();
  }
}
