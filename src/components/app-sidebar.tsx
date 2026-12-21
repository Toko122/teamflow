
"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FolderKanban,
  SquareCheck,
  Users,
  ChartColumn,
  Mail,
  UserCog,
  Settings,
  CircleHelp,
  Building,
  ClipboardCheck,
} from "lucide-react";

import { SidebarOptInForm } from "@/components/sidebar-opt-in-form";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";

const navGroups = [
  {
    label: "Workspace",
    items: [
      { title: "Overview", url: "/features/dashboard", icon: LayoutDashboard },
      {
        title: "Organizations",
        url: "/features/dashboard/page/organizations",
        icon: Building,
      },
      {
        title: "Projects",
        url: "/features/dashboard/page/projects",
        icon: FolderKanban,
      },
      {
        title: "My Tasks",
        url: "/features/dashboard/page/tasks",
        icon: SquareCheck,
        notificationCategory: "my_tasks" as const,
      },
      {
        title: "Task Reviews",
        url: "/features/dashboard/page/tasks/review",
        icon: ClipboardCheck,
        notificationCategory: "task_reviews" as const,
      }
    ],
  },
  {
    label: "Management",
    items: [
      { title: "Reports", url: "/features/dashboard/page/reports", icon: ChartColumn },
      {
        title: "Invitations",
        url: "/features/dashboard/page/invitation",
        icon: Mail,
        isInvitation: true,
      }
    ],
  },
  {
    label: "Preferences",
    items: [
      {
        title: "Help & Support",
        url: "/features/contact/page",
        icon: CircleHelp,
      },
    ],
  },
];

type NotificationCounts = {
  myTasks: number;
  taskReviews: number;
};

export function AppSidebar({
  ...props
}: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();

  const [pendingInvitations, setPendingInvitations] = React.useState(0);

  const [notificationCounts, setNotificationCounts] =
    React.useState<NotificationCounts>({
      myTasks: 0,
      taskReviews: 0,
    });

  const fetchInvitationCount = React.useCallback(async () => {
    try {
      const response = await fetch(
        "/features/dashboard/page/invitation/api/count",
        {
          method: "GET",
          cache: "no-store",
          credentials: "include",
        }
      );

      if (!response.ok) return;

      const data = await response.json();

      setPendingInvitations(
        Number.isFinite(Number(data.count))
          ? Number(data.count)
          : 0
      );
    } catch (error) {
      console.error("INVITATION COUNT ERROR:", error);
    }
  }, []);

  const fetchNotificationCounts = React.useCallback(async () => {
    try {
      const response = await fetch(
        "/features/dashboard/page/notifications/api/count",
        {
          method: "GET",
          cache: "no-store",
          credentials: "include",
        }
      );

      if (!response.ok) return;

      const data = await response.json();

      setNotificationCounts({
        myTasks: Number(data.counts?.myTasks) || 0,
        taskReviews: Number(data.counts?.taskReviews) || 0,
      });
    } catch (error) {
      console.error("NOTIFICATION COUNT FETCH ERROR:", error);
    }
  }, []);

  const markCategoryAsRead = React.useCallback(
    async (category: "my_tasks" | "task_reviews") => {
      try {
        const response = await fetch(
          "/features/dashboard/page/notifications/api/read",
          {
            method: "PATCH",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ category }),
          }
        );

        if (response.ok) {
          await fetchNotificationCounts();
        }
      } catch (error) {
        console.error("MARK NOTIFICATIONS READ ERROR:", error);
      }
    },
    [fetchNotificationCounts]
  );

  React.useEffect(() => {
    fetchInvitationCount();
    fetchNotificationCounts();

    const interval = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      fetchInvitationCount();
      fetchNotificationCounts();
    }, 10000);

    const handleFocus = () => {
      fetchInvitationCount();
      fetchNotificationCounts();
    };

    const handleInvitationUpdate = () => {
      fetchInvitationCount();
    };

    const handleNotificationUpdate = () => {
      fetchNotificationCounts();
    };

    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleFocus);

    window.addEventListener(
      "teamflow:invitations-updated",
      handleInvitationUpdate
    );

    window.addEventListener(
      "teamflow:notifications-updated",
      handleNotificationUpdate
    );

    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleFocus);

      window.removeEventListener(
        "teamflow:invitations-updated",
        handleInvitationUpdate
      );

      window.removeEventListener(
        "teamflow:notifications-updated",
        handleNotificationUpdate
      );
    };
  }, [fetchInvitationCount, fetchNotificationCounts]);

  React.useEffect(() => {
    if (
      pathname === "/features/dashboard/page/tasks" ||
      pathname.startsWith("/features/dashboard/page/tasks/")
    ) {
      if (pathname.startsWith("/features/dashboard/page/tasks/review")) {
        markCategoryAsRead("task_reviews");
      } else {
        markCategoryAsRead("my_tasks");
      }
    }
  }, [pathname, markCategoryAsRead]);

  const getNotificationCount = (
    category?: "my_tasks" | "task_reviews"
  ) => {
    if (category === "my_tasks") return notificationCounts.myTasks;
    if (category === "task_reviews") return notificationCounts.taskReviews;
    return 0;
  };

  return (
    <Sidebar {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<Link href="/features/dashboard" onClick={() => setOpenMobile(false)} />}>
              <div className="flex aspect-square size-10 items-center justify-center rounded-lg">
                <img src="/teamflow.webp" alt="" width={40} height={40} className="size-10 object-contain" />
              </div>

              <span className="text-2xl leading-none font-medium">
                TeamFlow
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {navGroups.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel className="uppercase tracking-wider">
              {group.label}
            </SidebarGroupLabel>

            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const isActive =
                    pathname === item.url ||
                    (item.url !== "/features/dashboard" &&
                      pathname.startsWith(`${item.url}/`) &&
                      !(item.url.endsWith("/tasks") && pathname.startsWith(`${item.url}/review`)));

                  const notificationCount =
                    "notificationCategory" in item
                      ? getNotificationCount(item.notificationCategory)
                      : 0;

                  const showNotification =
                    "notificationCategory" in item;

                  const showInvitation =
                    "isInvitation" in item && item.isInvitation;

                  const count = showInvitation
                    ? pendingInvitations
                    : notificationCount;

                  const showCount =
                    showNotification || showInvitation;

                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        isActive={isActive}
                        render={<Link href={item.url} onClick={() => setOpenMobile(false)} aria-current={isActive ? "page" : undefined} />}
                      >
                        <item.icon />

                        <span>{item.title}</span>

                        {showCount && (
                          <span
                            className={`ml-auto flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold leading-none ${
                              count > 0
                                ? "bg-destructive text-white"
                                : "bg-muted text-muted-foreground"
                            }`}
                          >
                            {count > 99 ? "99+" : count}
                          </span>
                        )}
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter>
        <div className="p-1">
          <SidebarOptInForm />
        </div>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
