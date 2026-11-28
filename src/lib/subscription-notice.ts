// The API can prefix notices with a warning symbol. The web UI renders its own icon.
export function subscriptionNoticeText(notice: string): string {
  return notice.replace(/^\s*\u26A0[\uFE0E\uFE0F]?\s*/u, "");
}
