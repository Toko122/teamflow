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
      SELECT DISTINCT
        p.id,
        p.name
      FROM projects p
      LEFT JOIN project_members pm
        ON pm.project_id = p.id
        AND pm.user_id = $1
      WHERE
        p.owner_id = $1
        OR pm.role IN ('owner', 'admin')
      ORDER BY p.name ASC
      `,
      [session.id]
    );

    return NextResponse.json({ projects: rows });
  } catch (error) {
    console.error("GET INVITATION PROJECTS:", error);

    return NextResponse.json(
      { message: "Failed to load projects" },
      { status: 500 }
    );
  }
}
