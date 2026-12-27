/**
 * The seam for payments. Nothing is charged in Phase 1, so everything is
 * allowed. When payments arrive, only this function should need to know.
 * Open question: what is free and what is paid (docs/ROADMAP.md).
 */
export type PaidFeature = "film-export" | "extra-images" | "extra-dreams";

export function isIncluded(_feature: PaidFeature): boolean {
  void _feature;
  return true;
}
