// Colour for each status
export const stageColors: Record<string, string> = {
  Saved: "var(--color-stage-saved)",
  Applied: "var(--color-stage-applied)",
  Interview: "var(--color-stage-interview)",
  Offered: "var(--color-stage-offered)",
  Rejected: "var(--color-stage-rejected)",
};

export function stageColor(status: string) {
  return stageColors[status] ?? "var(--color-ink-soft)";
}
