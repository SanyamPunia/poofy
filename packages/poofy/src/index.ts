export { poofy } from "./core/binding";
export { defineEffect } from "./core/define";
export { cubicBezier } from "./core/easing";
export { fire } from "./core/fire";
export type {
  BaseConfig,
  Cancel,
  Config,
  Effect,
  Env,
  FireAt,
  FireConfig,
  GestureTrigger,
  Instance,
  PointerKind,
  PointTrigger,
  Rect,
  SkipRules,
  Stop,
  StopOptions,
  Trigger,
  TriggerPoint,
} from "./core/types";

/** Links, buttons, form fields and menu items. Use in `filter` to keep effects off controls. */
export const CONTROLS =
  'a[href], button, input, label, select, summary, textarea, [role="button"], [role="link"], [role="menuitem"], [role="checkbox"], [role="switch"], [role="tab"], [contenteditable=""], [contenteditable="true"]';
