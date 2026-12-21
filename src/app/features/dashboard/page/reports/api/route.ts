import { connection } from "next/server";

import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { isLoggedIn } from "@/lib/auth";

const allowedPeriods = [7, 30, 90] as const;

type Period = (typeof allowedPeriods)[number];

const accessibleProjectsSQL = `
  SELECT DISTINCT
    p.id,
    p.name,
    p.created_at
  FROM projects p
  WHERE
    p.owner_id = $1::uuid
    OR EXISTS (
      SELECT 1
      FROM project_members pm
      WHERE pm.project_id = p.id
        AND pm.user_id = $1::uuid
    )
    OR EXISTS (
      SELECT 1
      FROM organization_members om
      WHERE om.organization_id = p.organization_id
        AND om.user_id = $1::uuid
    )
`;

export async function GET(req: NextRequest) {
  await connection();
  try {
    const session = await isLoggedIn();

    if (!session?.id) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const rawPeriod = Number(
      req.nextUrl.searchParams.get("period") ?? 30
    );

    const period: Period = allowedPeriods.includes(
      rawPeriod as Period
    )
      ? (rawPeriod as Period)
      : 30;

    const userId = session.id;

    const [
      overviewResult,
      statusResult,
      priorityResult,
      productivityResult,
      projectsResult,
    ] = await Promise.all([
      // OVERVIEW
      pool.query(
        `
        WITH accessible_projects AS (
          ${accessibleProjectsSQL}
        )
        SELECT
          (SELECT COUNT(*) FROM accessible_projects)::int
            AS total_projects,

          COUNT(t.id)::int AS total_tasks,

          COUNT(t.id) FILTER (
            WHERE t.status = 'done'
          )::int AS completed_tasks,

          COUNT(t.id) FILTER (
            WHERE t.status <> 'done'
          )::int AS active_tasks,

          COUNT(t.id) FILTER (
            WHERE t.status <> 'done'
              AND t.due_date < CURRENT_DATE
          )::int AS overdue_tasks

        FROM accessible_projects p
        LEFT JOIN tasks t
          ON t.project_id = p.id
        `,
        [userId]
      ),

      // TASK STATUS DISTRIBUTION
      pool.query(
        `
        WITH accessible_projects AS (
          ${accessibleProjectsSQL}
        )
        SELECT
          t.status,
          COUNT(*)::int AS count
        FROM tasks t
        INNER JOIN accessible_projects p
          ON p.id = t.project_id
        GROUP BY t.status
        ORDER BY count DESC
        `,
        [userId]
      ),

      // PRIORITY DISTRIBUTION
      pool.query(
        `
        WITH accessible_projects AS (
          ${accessibleProjectsSQL}
        )
        SELECT
          t.priority,
          COUNT(*)::int AS count
        FROM tasks t
        INNER JOIN accessible_projects p
          ON p.id = t.project_id
        GROUP BY t.priority
        `,
        [userId]
      ),

      // DAILY PRODUCTIVITY
      pool.query(
        `
        WITH accessible_projects AS (
          ${accessibleProjectsSQL}
        ),
        days AS (
          SELECT generate_series(
            CURRENT_DATE - ($2::int - 1),
            CURRENT_DATE,
            INTERVAL '1 day'
          )::date AS day
        )
        SELECT
          TO_CHAR(days.day, 'YYYY-MM-DD') AS date,
          COUNT(t.id)::int AS completed
        FROM days
        LEFT JOIN tasks t
          ON t.completed_at >= days.day
          AND t.completed_at < days.day + INTERVAL '1 day'
          AND t.project_id IN (
            SELECT id FROM accessible_projects
          )
        GROUP BY days.day
        ORDER BY days.day ASC
        `,
        [userId, period]
      ),

      // PROJECT PERFORMANCE
      // PROJECT PERFORMANCE
pool.query(
  `
  WITH accessible_projects AS (
    ${accessibleProjectsSQL}
  )
  SELECT
    p.id,
    p.name,
    p.created_at,

    COUNT(t.id)::int AS total_tasks,

    COUNT(t.id) FILTER (
      WHERE t.status = 'done'
    )::int AS completed_tasks,

    COUNT(t.id) FILTER (
      WHERE t.status <> 'done'
    )::int AS active_tasks,

    COUNT(t.id) FILTER (
      WHERE t.status <> 'done'
        AND t.due_date < CURRENT_DATE
    )::int AS overdue_tasks

  FROM accessible_projects p

  LEFT JOIN tasks t
    ON t.project_id = p.id

  GROUP BY
    p.id,
    p.name,
    p.created_at

  ORDER BY
    COUNT(t.id) DESC,
    p.created_at DESC

  LIMIT 8
  `,
  [userId]
),
]);

    const overviewRow = overviewResult.rows[0];

    const totalTasks = Number(overviewRow.total_tasks);
    const completedTasks = Number(overviewRow.completed_tasks);

    const completionRate =
      totalTasks > 0
        ? Math.round((completedTasks / totalTasks) * 100)
        : 0;

    const statusLabels: Record<string, string> = {
      backlog: "Backlog",
      todo: "To do",
      in_progress: "In progress",
      in_review: "In review",
      changes_requested: "Changes requested",
      done: "Done",
    };

    const priorityLabels: Record<string, string> = {
      low: "Low",
      medium: "Medium",
      high: "High",
      urgent: "Urgent",
    };

    const productivity = productivityResult.rows.map((row) => {
      const date = new Date(`${row.date}T00:00:00`);

      return {
        date: row.date,
        label: date.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
        completed: Number(row.completed),
      };
    });

    const projects = projectsResult.rows.map((project) => {
      const projectTotal = Number(project.total_tasks);
      const projectCompleted = Number(project.completed_tasks);

      return {
        id: project.id,
        name: project.name,
        totalTasks: projectTotal,
        completedTasks: projectCompleted,
        activeTasks: Number(project.active_tasks),
        overdueTasks: Number(project.overdue_tasks),
        progress:
          projectTotal > 0
            ? Math.round(
                (projectCompleted / projectTotal) * 100
              )
            : 0,
      };
    });

    return NextResponse.json(
      {
        period,

        overview: {
          totalProjects: Number(overviewRow.total_projects),
          totalTasks,
          completedTasks,
          activeTasks: Number(overviewRow.active_tasks),
          overdueTasks: Number(overviewRow.overdue_tasks),
          completionRate,
        },

        statusDistribution: statusResult.rows.map((row) => ({
          status: row.status,
          label: statusLabels[row.status] ?? row.status,
          count: Number(row.count),
        })),

        priorityDistribution: priorityResult.rows.map((row) => ({
          priority: row.priority,
          label: priorityLabels[row.priority] ?? row.priority,
          count: Number(row.count),
        })),

        productivity,
        projects,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "private, no-store",
        },
      }
    );
  } catch (error) {
    console.error("[REPORTS API] GET ERROR:", error);

    return NextResponse.json(
      { message: "Failed to load reports" },
      { status: 500 }
    );
  }
}
