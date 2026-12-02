import {
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Link } from "react-router-dom";
import {
  RiErrorWarningLine,
  RiFileTextLine,
  RiMegaphoneLine,
  RiPauseLine,
  RiPlayLine,
} from "react-icons/ri";

import { usePublicNotices } from "../../features/notices/usePublicNotices";

const SCROLL_SPEED_PX_PER_SECOND = 70;
const MIN_SCROLL_DURATION_SECONDS = 12;

export default function NoticeMarquee() {
  const { notices, loading, error } = usePublicNotices();

  const [isPaused, setIsPaused] = useState(false);

  const groupRef = useRef(null);
  const trackRef = useRef(null);

  useLayoutEffect(() => {
    const group = groupRef.current;
    const track = trackRef.current;

    if (!group || !track || notices.length === 0) return;

    const updateDuration = () => {
      const groupWidth = group.getBoundingClientRect().width;

      if (!groupWidth) return;

      const duration = Math.max(
        MIN_SCROLL_DURATION_SECONDS,
        groupWidth / SCROLL_SPEED_PX_PER_SECOND
      );

      track.style.setProperty(
        "--notice-marquee-duration",
        `${duration.toFixed(2)}s`
      );
    };

    updateDuration();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", updateDuration);

      return () => window.removeEventListener("resize", updateDuration);
    }

    const observer = new ResizeObserver(updateDuration);
    observer.observe(group);

    return () => observer.disconnect();
  }, [notices]);

  if (loading || error || notices.length === 0) return null;

  const paused = isPaused;

  const renderNotice = (notice, index, isClone) => (
    <li
      key={`${isClone ? "clone-" : ""}${notice._id}-${index}`}
      className="flex shrink-0 items-center gap-2.5"
    >
      <RiFileTextLine
        className="h-4 w-4 shrink-0 text-slate-900/70"
        aria-hidden="true"
      />

      {notice.isImportant && (
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
          <RiErrorWarningLine className="h-3 w-3" aria-hidden="true" />
          Important
        </span>
      )}

      <Link
        to={`/notices#notice-${notice._id}`}
        tabIndex={isClone ? -1 : undefined}
        title={notice.title}
        className="whitespace-nowrap rounded-sm text-sm font-semibold text-slate-900 underline-offset-4 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900/60 focus-visible:ring-offset-2 focus-visible:ring-offset-amber-300"
      >
        {notice.title}
      </Link>

      <span
        className="h-1 w-1 shrink-0 rounded-full bg-slate-900/30"
        aria-hidden="true"
      />
    </li>
  );

  return (
    <section
      className="notice-marquee w-full border-y border-amber-400/70 bg-amber-300 text-slate-900"
      aria-label="Latest notices"
    >
      <div className="mx-auto flex h-14 max-w-[1600px] items-center gap-2 px-3 sm:h-[68px] sm:gap-4 sm:px-6 lg:px-10">
        <div className="flex shrink-0 items-center gap-2 rounded-full bg-slate-900 px-3 py-1.5 text-white shadow-sm sm:gap-2.5 sm:px-4 sm:py-2">
          <RiMegaphoneLine
            className="h-4 w-4 text-amber-300 sm:h-5 sm:w-5"
            aria-hidden="true"
          />

          <span className="text-[11px] font-bold uppercase tracking-wide sm:text-xs">
            Latest Notice
          </span>
        </div>

        <div
          className="notice-marquee__viewport relative min-w-0 flex-1 overflow-hidden py-2"
          role="region"
          aria-label="Scrolling notice titles"
        >
          <div
            ref={trackRef}
            className={`notice-marquee__track flex w-max items-center ${
              paused ? "notice-marquee__track--paused" : ""
            }`}
          >
            <ul
              ref={groupRef}
              className="notice-marquee__group flex shrink-0 items-center gap-5 pr-5 sm:gap-8 sm:pr-8"
            >
              {notices.map((notice, index) =>
                renderNotice(notice, index, false)
              )}
            </ul>

            <ul
              className="notice-marquee__group notice-marquee__clone flex shrink-0 items-center gap-5 pr-5 sm:gap-8 sm:pr-8"
              aria-hidden="true"
            >
              {notices.map((notice, index) =>
                renderNotice(notice, index, true)
              )}
            </ul>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsPaused((previous) => !previous)}
          aria-pressed={isPaused}
          aria-label={
            isPaused
              ? "Play notice scrolling"
              : "Pause notice scrolling"
          }
          className="notice-marquee__toggle flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white shadow-sm transition-colors hover:bg-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900/60 focus-visible:ring-offset-2 focus-visible:ring-offset-amber-300 sm:h-10 sm:w-10"
        >
          {isPaused ? (
            <RiPlayLine
              className="h-4 w-4 sm:h-5 sm:w-5"
              aria-hidden="true"
            />
          ) : (
            <RiPauseLine
              className="h-4 w-4 sm:h-5 sm:w-5"
              aria-hidden="true"
            />
          )}
        </button>
      </div>
    </section>
  );
}
