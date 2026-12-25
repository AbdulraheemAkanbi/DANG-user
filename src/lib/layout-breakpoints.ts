/**
 * App shell responsive breakpoints (px):
 * - ≤520: mobile footer + drawer; no left rail
 * - 521–1000: icon left rail only; no right rail
 * - 1001–1279: icon left rail + right rail
 * - ≥1280: full left rail + right rail
 *
 * Full class strings so Tailwind JIT detects them.
 */

export const shellSidebarWrap = "hidden min-[521px]:block";
export const shellSidebarFull = "hidden xl:flex";
export const shellSidebarCompact = "flex xl:hidden";

export const shellRightRail = "hidden min-[1001px]:block";

/** Sisters Near You routes: right rail hidden ≤1100px */
export const shellSistersRightRail = "hidden min-[1101px]:block";
export const shellDefaultRightRailWidth =
  "w-[372px] max-xl:w-[min(372px,calc(100vw-5.5rem))] shrink-0";
export const shellSistersRightRailWidth =
  "min-w-0 w-full min-[1101px]:min-w-[16.5rem] min-[1101px]:w-[clamp(16.5rem,34%,23.25rem)] min-[1101px]:max-w-[23.25rem] min-[1101px]:shrink";

/** Main column inset on mobile — matches home feed (px-4 / sm:px-5) */
export const shellMainContentInsetX = "max-[520px]:px-4";

/** Horizontal inset from viewport — scales up with width */
export const shellInsetX =
  "max-[520px]:px-0 min-[521px]:px-3 min-[1001px]:px-4 xl:px-9";

/** Figma outer vertical gutter (xl only) */
export const shellGutterOuterY = "xl:gap-9 xl:py-3";

/** Main ↔ right rail when shellGutter (help contact rail from 801px, default rail 1001px+) */
export const shellGutterRowGap =
  "min-[521px]:gap-2 min-[801px]:gap-3 min-[1001px]:gap-4 xl:gap-9";

/** Column gap when shellGutter is off (still inset from edges) */
export const shellRowGap = "min-[1001px]:gap-3 min-[521px]:gap-2";

export const shellMainMobilePad = "max-[520px]:pb-[5.5rem]";

/** Icon rail (72px) + shell inset — fixed bars in main column, 521px–700px */
export const eventDetailMobileRsvpBarInset =
  "left-5 right-5 min-[521px]:max-[700px]:left-[calc(0.75rem+4.5rem+0.5rem+1.25rem)] min-[521px]:max-[700px]:right-[calc(0.75rem+1.25rem)]";

export const mobileOnlyFlex = "hidden max-[520px]:flex";
export const mobileOnlyBlock = "hidden max-[520px]:block";

export const homeMenuAvatar = "hidden max-[520px]:inline-flex min-[521px]:hidden";

/** Sticky rail top offset matches outer padding tier */
export const shellRailStickyTop = "top-0 min-[1001px]:top-2 xl:top-3";

/** Legacy full-bleed shell (spaces / community in-page right column) */
export const shellGutterClassic =
  "max-[520px]:px-0 xl:gap-9 xl:px-9 xl:py-3";
export const shellGutterClassicRow = "xl:gap-9";

/** Spaces directory (shell uses classic gutter at xl — no double pad) */
export const spacesDirectoryInsetX =
  "max-[520px]:px-0 min-[521px]:px-3 min-[1001px]:px-4 xl:px-0";

/** Spaces directory grid: 1 → 2 cols (521px+) → 3 cols above 1100px */
export const spacesDirectoryGrid =
  "grid grid-cols-1 gap-4 min-[521px]:grid-cols-2 min-[1101px]:grid-cols-3";

/** Event detail: in-page info / ticket column — stack ≤700px, side-by-side ≥701px */
export const eventDetailSideLayout =
  "flex flex-col gap-6 min-[701px]:flex-row min-[701px]:items-start min-[701px]:gap-4 lg:gap-6";
export const eventDetailSideAside =
  "hidden w-full min-[701px]:sticky min-[701px]:top-3 min-[701px]:block min-[701px]:min-w-[16.5rem] min-[701px]:w-[clamp(16.5rem,34%,23.25rem)] min-[701px]:max-w-[23.25rem] min-[701px]:shrink min-[701px]:self-start";
export const eventDetailMainMetaOnly = "min-[701px]:hidden";

/** Course detail: mirror event detail — stack ≤700px; main + progress rail ≥701px */
export const courseDetailSideLayout = eventDetailSideLayout;
export const courseDetailSideAside =
  "hidden w-full min-[701px]:sticky min-[701px]:top-20 min-[701px]:block min-[701px]:w-[min(100%,300px)] min-[701px]:shrink-0 min-[701px]:self-start xl:w-[340px]";
export const courseDetailMainAsideOnly = "min-[701px]:hidden";
/** Fixed primary CTA bar — same horizontal inset as event RSVP bar */
export const courseDetailMobileActionBarInset = eventDetailMobileRsvpBarInset;
export const courseDetailMobileScrollPad =
  "max-[700px]:pb-[calc(0.625rem+3rem+0.5rem)] max-[520px]:pb-11";

/** Event reserve: stack ≤750px; side-by-side ≥751px */
export const eventReserveLayout =
  "flex flex-col gap-6 min-[751px]:flex-row min-[751px]:items-start min-[751px]:gap-5 lg:gap-6";
/** Summary column width when paired with the form */
export const eventReserveSummaryColumn =
  "w-full max-w-none min-[751px]:min-w-[15rem] min-[751px]:w-[clamp(15rem,38%,22.5rem)] min-[751px]:max-w-[22.5rem] min-[751px]:shrink-0";
export const eventReserveFormColumn = "min-w-0 w-full flex-1";
/** Form footers: stack until the main area is wide enough for a row */
export const eventReserveFormActions =
  "flex flex-col-reverse gap-3 pt-2 min-[1001px]:flex-row min-[1001px]:justify-end [&_a]:w-full [&_button]:w-full min-[1001px]:[&_a]:w-auto min-[1001px]:[&_button]:w-auto";

/** Profile business archives: stack ≤849px; list + help column ≥850px */
export const profileBusinessArchivesGrid =
  "grid w-full items-start gap-6 min-[850px]:grid-cols-[minmax(0,1fr)_minmax(0,340px)]";
/** Profile business card editor: stack ≤849px; form + sidebar ≥850px */
export const profileBusinessEditorGrid =
  "grid w-full items-start gap-6 sm:gap-8 min-[850px]:grid-cols-[minmax(0,1fr)_minmax(0,380px)]";
/** On stacked layouts, show help/sidebar block above main content */
export const profileBusinessStackHelpFirst = "order-1 min-[850px]:order-none";
export const profileBusinessStackMainSecond = "order-2 min-[850px]:order-none";
export const profileBusinessArchivesHelpAside =
  "w-full min-w-0 min-[850px]:max-w-[340px] min-[850px]:justify-self-end";
export const profileBusinessEditorSidebar =
  "w-full min-w-0 min-[850px]:max-w-[380px] min-[850px]:justify-self-end";
/** Archives hub CTA: full width under subtitle ≤849px; inline in header ≥850px */
export const profileBusinessHeaderCtaInline = "hidden min-[850px]:inline-flex";
export const profileBusinessHeaderCtaStacked = "mt-4 min-[850px]:hidden";

/** Help My Requests: 2 KPI cols ≤700px; tabs + search stack ≤700px */
export const helpRequestsKpiGrid =
  "grid grid-cols-2 gap-3 min-[701px]:grid-cols-3";
export const helpRequestsTabsToolbar =
  "flex flex-col gap-4 min-[701px]:flex-row min-[701px]:items-center min-[701px]:justify-between";
export const helpRequestsSearchField = "relative w-full min-[701px]:max-w-xs";

/** Help Contact Support: right rail hidden ≤800px; fixed 340px card column 801px+ */
export const shellHelpContactRightRail = "hidden min-[801px]:block";
export const shellHelpContactRightRailWidth =
  "w-full min-w-0 min-[801px]:w-[340px] min-[801px]:max-w-[340px] min-[801px]:shrink-0";
export const helpContactMobileAside = "w-full min-w-0 min-[801px]:hidden";
export const helpContactFormColumn = "min-w-0 w-full";

/** Settings: hub cards + section split — stack ≤1000px; nav | panel ≥1001px */
export const settingsHubGrid =
  "grid gap-6 min-[1001px]:grid-cols-[minmax(0,360px)_minmax(0,1fr)] min-[1001px]:items-start";
export const settingsSectionSplit = settingsHubGrid;
export const settingsSideNavDesktop = "hidden min-[1001px]:block";
export const settingsSectionBackMobile = "mt-0.5 shrink-0 min-[1001px]:hidden";
export const settingsPageBackWhenSection =
  "max-[1000px]:hidden";
/** Mobile section body — full width; hide duplicate panel title beside back row */
export const settingsSectionPanelBody =
  "w-full min-w-0 max-[1000px]:[&_h2:first-of-type]:sr-only";
/** Settings panel footers — delete / cancel side by side, equal width */
export const settingsPanelFooterActions =
  "mt-6 flex flex-row items-stretch gap-2 sm:gap-3 [&_a]:inline-flex [&_a]:h-12 [&_a]:min-w-0 [&_a]:flex-1 [&_a]:items-center [&_a]:justify-center [&_a]:px-3 [&_a]:text-center [&_button]:h-12 [&_button]:min-w-0 [&_button]:flex-1 [&_button]:px-3 [&_button]:text-center [&_button]:whitespace-normal sm:[&_button]:whitespace-nowrap";
/** Settings nav / hub primary column — sticky only ≥1001px (never on stacked mobile hub) */
export const settingsStickyNavColumn =
  `${shellRailStickyTop} min-[1001px]:sticky min-[1001px]:z-[1] min-[1001px]:self-start min-[1001px]:max-h-[calc(100dvh-2.5rem)] min-[1001px]:overflow-y-auto min-[1001px]:overscroll-contain xl:max-h-[calc(100dvh-3rem)]`;

/** Chat / circles inbox — full-width list ≤800px; split inbox | thread ≥801px */
export const chatInboxListVisible = (hasActiveThread: boolean) =>
  hasActiveThread
    ? "hidden min-[801px]:flex"
    : "flex min-w-0 w-full max-w-none";
export const chatInboxThreadVisible = (hasActiveThread: boolean) =>
  hasActiveThread
    ? "flex min-w-0 w-full flex-1 flex-col"
    : "hidden min-[801px]:flex min-w-0 flex-1 flex-col";
export const chatInboxListWidth =
  "max-w-none min-[801px]:max-w-[340px] min-[801px]:shrink-0 xl:max-w-[360px]";
export const chatThreadMobileBack = "shrink-0 min-[801px]:hidden";
/** Group info modal — right-edge sheet */
export const chatGroupInfoModalContent =
  "fixed right-0 top-0 z-[61] flex h-[100dvh] max-h-[100dvh] w-full max-w-[340px] flex-col overflow-hidden rounded-l-[20px] border-l border-neutral-border bg-neutral-background shadow-2xl outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right data-[state=closed]:duration-200 data-[state=open]:duration-200";
export const chatGroupInfoModalOverlay =
  "fixed inset-0 z-[60] bg-black/40 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0";
/** Full contact / group info pages — stack ≤1000px; main + sidebar ≥1001px */
export const chatInfoPageGrid =
  "mx-auto mt-6 grid max-w-6xl gap-6 min-[1001px]:grid-cols-[minmax(0,1fr)_min(100%,320px)]";
export const chatInfoPageMain = "min-w-0 order-1 min-[1001px]:order-none";
export const chatInfoPageAside = "min-w-0 order-2 min-[1001px]:order-none";