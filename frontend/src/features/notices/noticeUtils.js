export const NOTICES_CHANGED_EVENT = "notices:changed";

const HIDDEN_STATUSES = new Set([
  "draft",
  "pending",
  "rejected",
  "unpublished",
  "archived",
  "deleted",
]);

export const emitNoticesChanged = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(NOTICES_CHANGED_EVENT));
  }
};

export const isPublicNotice = (notice) => {
  if (!notice || !notice._id) return false;

  if (notice.isDeleted || notice.deletedAt) return false;

  if (
    notice.isPublished === false ||
    notice.isPublic === false ||
    notice.published === false
  ) {
    return false;
  }

  const status =
    typeof notice.status === "string"
      ? notice.status.trim().toLowerCase()
      : "";

  return !HIDDEN_STATUSES.has(status);
};

const getNoticeTimestamp = (value) => {
  const timestamp = new Date(value).getTime();

  return Number.isNaN(timestamp) ? 0 : timestamp;
};

export const selectPublicNotices = (notices = []) =>
  notices
    .filter(isPublicNotice)
    .sort((a, b) => {
      const dateDifference =
        getNoticeTimestamp(b.date) - getNoticeTimestamp(a.date);

      if (dateDifference !== 0) return dateDifference;

      return (
        getNoticeTimestamp(b.createdAt) -
        getNoticeTimestamp(a.createdAt)
      );
    });
