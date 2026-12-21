
import type { PoolClient } from "pg";

export type NotificationCategory =
  | "my_tasks"
  | "task_reviews"
  | "project_member_joined";

type CreateNotificationInput = {
  userId: string;
  actorId?: string | null;
  category: NotificationCategory;
  title: string;
  message: string;
  href: string;
  entityType?: string | null;
  entityId?: string | null;
};

export async function createNotification(
  client: PoolClient,
  data: CreateNotificationInput
) {
  if (!data.userId) return;

  await client.query(
    `
    INSERT INTO notifications (
      user_id,
      actor_id,
      category,
      title,
      message,
      href,
      entity_type,
      entity_id
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    `,
    [
      data.userId,
      data.actorId ?? null,
      data.category,
      data.title,
      data.message,
      data.href,
      data.entityType ?? null,
      data.entityId ?? null,
    ]
  );
}
