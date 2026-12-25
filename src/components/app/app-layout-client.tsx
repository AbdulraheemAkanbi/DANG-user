"use client";

import * as React from "react";
import { Suspense } from "react";
import { usePathname } from "next/navigation";

import { AppShell } from "@/components/app/app-shell";
import { HistoryAsideConnected } from "@/components/history/history-aside-connected";
import { HistoryUiProvider } from "@/components/history/history-context";
import { LearningCourseModalsConnected } from "@/components/learning/learning-course-modals-connected";
import { LearningUiProvider } from "@/components/learning/learning-context";
import { ChallengesAsideConnected } from "@/components/challenges/challenges-aside-connected";
import { ChallengesUiProvider } from "@/components/challenges/challenges-context";
import { LifestyleAsideConnected } from "@/components/lifestyle/lifestyle-aside-connected";
import { LifestyleUiProvider } from "@/components/lifestyle/lifestyle-context";
import { NotificationsAside } from "@/components/notifications/notifications-aside";
import { ProfileLayoutAside } from "@/components/profile/profile-layout-aside";
import { EventsAsideConnected } from "@/components/events/events-aside-connected";
import { EventsUiProvider } from "@/components/events/events-context";
import { HelpAsideConnected } from "@/components/help/help-aside-connected";
import { ChatStreamRootProvider } from "@/components/chat/chat-stream-provider";
import { PushNotificationsSetup } from "@/components/push/push-notifications-setup";
import { SistersLayoutAside } from "@/components/sisters/sisters-layout-client";
import { isProfileSelfHubPath } from "@/lib/profile/profile-routes-layout";
import { PostThreadAside } from "@/components/feed/post-thread-aside";

export function AppLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const isSpacesRoute = React.useMemo(() => {
    if (pathname === "/spaces" || pathname === "/spaces/") return true;
    return /^\/spaces\/[^/]+/.test(pathname);
  }, [pathname]);

  const isCommunityRoute = React.useMemo(
    () =>
      pathname === "/community" || pathname.startsWith("/community/"),
    [pathname],
  );

  const isSistersRoute = React.useMemo(
    () => pathname === "/sisters-near-you" || pathname.startsWith("/sisters-near-you/"),
    [pathname]
  );

  const isProfileRoute = React.useMemo(
    () => pathname === "/profile" || pathname.startsWith("/profile/"),
    [pathname]
  );

  const isProfileSelfHub = React.useMemo(
    () => isProfileSelfHubPath(pathname),
    [pathname],
  );

  const isProfileBusinessCardSelfFlow = React.useMemo(
    () =>
      isProfileRoute
      && pathname.includes("/profile/business-card")
      && isProfileSelfHub,
    [isProfileRoute, pathname, isProfileSelfHub],
  );

  const isJourneyRoute = React.useMemo(
    () => pathname === "/journey" || pathname.startsWith("/journey/"),
    [pathname],
  );

  const isSettingsRoute =
    pathname === "/settings" || pathname.startsWith("/settings/");

  const isNotificationsRoute = pathname === "/notifications";

  const isHistoryRoute =
    pathname === "/history" || pathname.startsWith("/history/");

  const isLearningRoute =
    pathname === "/learning" || pathname.startsWith("/learning/");

  const isLifestyleRoute =
    pathname === "/lifestyle" || pathname.startsWith("/lifestyle/");

  const isLifestyleStatusRoute = pathname.startsWith(
    "/lifestyle/tester/status"
  );

  const showLifestyleAside =
    isLifestyleRoute && !isLifestyleStatusRoute;

  const isChallengesRoute =
    pathname === "/challenges" || pathname.startsWith("/challenges/");

  const isChatRoute =
    pathname === "/chat" ||
    pathname.startsWith("/chat/") ||
    pathname === "/circles" ||
    pathname.startsWith("/circles/");

  const isHelpRoute =
    pathname === "/help" || pathname.startsWith("/help/");

  const showHelpAside =
    pathname.startsWith("/help/topics/") || pathname === "/help/contact";

  const isEventsRoute =
    pathname === "/events" || pathname.startsWith("/events/");

  /** Event detail embeds Event Info in the page (beside the hero). */
  const showEventsAside = false;

  const isLearningCourseDetail = React.useMemo(
    () => /^\/learning\/[^/]+$/.test(pathname),
    [pathname]
  );

  const postThreadId = React.useMemo(() => {
    const match = pathname.match(/^\/posts\/([^/]+)$/);
    if (!match?.[1]) return null;
    const segment = match[1];
    if (segment === "search") return null;
    return segment;
  }, [pathname]);

  const isLearningLessonRoute = React.useMemo(
    () => /^\/learning\/[^/]+\/lessons\//.test(pathname),
    [pathname]
  );

  const isLiveSessionRoute = React.useMemo(
    () =>
      /^\/events\/[^/]+\/live\/?$/.test(pathname)
      || /^\/spaces\/[^/]+\/live\/[^/]+/.test(pathname),
    [pathname],
  );

  const customAside = React.useMemo(() => {
    if (isChallengesRoute) {
      return (
        <Suspense fallback={null}>
          <ChallengesAsideConnected />
        </Suspense>
      );
    }
    if (showLifestyleAside) {
      return (
        <Suspense fallback={null}>
          <LifestyleAsideConnected />
        </Suspense>
      );
    }
    if (isHistoryRoute) {
      return (
        <Suspense fallback={null}>
          <HistoryAsideConnected />
        </Suspense>
      );
    }
    if (isNotificationsRoute) return <NotificationsAside />;
    if (isSistersRoute) {
      return (
        <Suspense fallback={null}>
          <SistersLayoutAside />
        </Suspense>
      );
    }
    if (isJourneyRoute) {
      return <ProfileLayoutAside journeyMode />;
    }
    if (isProfileRoute && !isProfileBusinessCardSelfFlow) {
      return <ProfileLayoutAside />;
    }
    if (showHelpAside) {
      return (
        <Suspense fallback={null}>
          <HelpAsideConnected />
        </Suspense>
      );
    }
    if (showEventsAside) {
      return (
        <Suspense fallback={null}>
          <EventsAsideConnected />
        </Suspense>
      );
    }
    if (postThreadId) {
      return <PostThreadAside postId={postThreadId} />;
    }
    return undefined;
  }, [
    isChallengesRoute,
    showLifestyleAside,
    isHistoryRoute,
    isNotificationsRoute,
    isSistersRoute,
    isJourneyRoute,
    isProfileRoute,
    isProfileBusinessCardSelfFlow,
    showHelpAside,
    showEventsAside,
    postThreadId,
  ]);

  const shellGutter =
    isProfileRoute ||
    isJourneyRoute ||
    isSistersRoute ||
    isSpacesRoute ||
    isCommunityRoute ||
    isNotificationsRoute ||
    isHistoryRoute ||
    isLearningRoute ||
    isLifestyleRoute ||
    isChallengesRoute ||
    isChatRoute ||
    isHelpRoute ||
    isEventsRoute ||
    isSettingsRoute ||
    pathname === "/home" ||
    pathname.startsWith("/posts/");

  const shellEdgeInset = !isSpacesRoute && !isCommunityRoute;

  const shell = (
    <AppShell
      shellEdgeInset={shellEdgeInset}
      showAside={
        !isProfileBusinessCardSelfFlow &&
        !isSettingsRoute &&
        !isSpacesRoute &&
        !isCommunityRoute &&
        !isChatRoute &&
        !isLearningRoute &&
        !isLearningLessonRoute &&
        !isLiveSessionRoute &&
        (!isLifestyleRoute || showLifestyleAside) &&
        (!isHelpRoute || showHelpAside) &&
        (!isEventsRoute || showEventsAside)
      }
      showTopNavbar={
        !isLiveSessionRoute
        && (isProfileSelfHub ||
        isSpacesRoute ||
        isCommunityRoute ||
        isNotificationsRoute ||
        isHistoryRoute ||
        isLearningRoute ||
        isLifestyleRoute ||
        isChallengesRoute ||
        isChatRoute ||
        isHelpRoute ||
        isEventsRoute ||
        isSettingsRoute)
      }
      aside={customAside}
      shellGutter={shellGutter && !isLiveSessionRoute}
      showSidebar={!isLearningLessonRoute && !isLiveSessionRoute}
    >
      {children}
    </AppShell>
  );

  let content = shell;
  if (isHistoryRoute) {
    content = <HistoryUiProvider>{shell}</HistoryUiProvider>;
  } else if (isLearningRoute) {
    content = (
      <LearningUiProvider>
        {shell}
        {isLearningCourseDetail || isLearningLessonRoute ? (
          <Suspense fallback={null}>
            <LearningCourseModalsConnected />
          </Suspense>
        ) : null}
      </LearningUiProvider>
    );
  } else if (isLifestyleRoute) {
    content = <LifestyleUiProvider>{shell}</LifestyleUiProvider>;
  } else if (isChallengesRoute) {
    content = <ChallengesUiProvider>{shell}</ChallengesUiProvider>;
  } else if (isEventsRoute) {
    content = <EventsUiProvider>{shell}</EventsUiProvider>;
  }

  return (
    <ChatStreamRootProvider>
      <PushNotificationsSetup />
      {content}
    </ChatStreamRootProvider>
  );
}