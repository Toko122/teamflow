import { connection } from "next/server";

import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { getCurrentUserId } from "@/lib/user";

export async function GET() {
  await connection();
  try {
    const userId = await getCurrentUserId();

    if (!userId) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    // User organizations
    const organizationsResult = await pool.query(
      `
      SELECT
        o.id,
        o.name,
        o.owner_id,
        o.created_at,
        CASE
          WHEN o.owner_id = $1 THEN 'owner'
          ELSE om.role
        END AS user_role,
        (
          SELECT COUNT(*)
          FROM organization_members members
          WHERE members.organization_id = o.id
        ) AS members_count
      FROM organizations o
      LEFT JOIN organization_members om
        ON om.organization_id = o.id
        AND om.user_id = $1
      WHERE
        o.owner_id = $1
        OR om.user_id = $1
      ORDER BY o.created_at DESC
      `,
      [userId]
    );

    // User projects
    const projectsResult = await pool.query(
      `
      SELECT DISTINCT
        p.id,
        p.name,
        p.description,
        p.organization_id,
        p.owner_id,
        p.created_at,
        o.name AS organization_name,
        CASE
          WHEN p.owner_id = $1 THEN 'owner'
          ELSE pm.role
        END AS user_role
      FROM projects p
      INNER JOIN organizations o
        ON o.id = p.organization_id
      LEFT JOIN project_members pm
        ON pm.project_id = p.id
        AND pm.user_id = $1
      WHERE
        p.owner_id = $1
        OR pm.user_id = $1
      ORDER BY p.created_at DESC
      `,
      [userId]
    );

    const organizations = organizationsResult.rows;
    const projects = projectsResult.rows;

    const ownedOrganizations = organizations.filter(
      (org) => org.owner_id === userId
    );

    const ownedProjects = projects.filter(
      (project) => project.owner_id === userId
    );

    const participatingProjects = projects.filter(
      (project) => project.owner_id !== userId
    );

    return NextResponse.json({
      success: true,

      stats: {
        totalOrganizations: organizations.length,
        ownedOrganizations: ownedOrganizations.length,
        memberOrganizations:
          organizations.length - ownedOrganizations.length,

        totalProjects: projects.length,
        ownedProjects: ownedProjects.length,
        participatingProjects: participatingProjects.length,
      },

      organizations,
      projects,
      ownedProjects,
      participatingProjects,
      recentProjects: projects.slice(0, 5),
    });
  } catch (error) {
    console.error("Dashboard overview error:", error);

    return NextResponse.json(
      { message: "Failed to load dashboard overview" },
      { status: 500 }
    );
  }
}
