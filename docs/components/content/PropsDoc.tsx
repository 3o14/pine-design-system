import { PropsTable, type PropDefinition } from "./PropsTable";
import alertProps from "../../content/props/alert.json";
import buttonProps from "../../content/props/button.json";
import badgeProps from "../../content/props/badge.json";
import checkboxProps from "../../content/props/checkbox.json";
import dialogProps from "../../content/props/dialog.json";
import dropdownProps from "../../content/props/dropdown.json";
import progressBarProps from "../../content/props/progress-bar.json";
import spinnerProps from "../../content/props/spinner.json";
import switchProps from "../../content/props/switch.json";
import tabProps from "../../content/props/tab.json";
import textProps from "../../content/props/text.json";
import textFieldProps from "../../content/props/text-field.json";
import toastOptions from "../../content/props/toast-options.json";
import toastProviderProps from "../../content/props/toast-provider.json";
import tooltipProps from "../../content/props/tooltip.json";
import tooltipProviderProps from "../../content/props/tooltip-provider.json";

const PROPS_MAP: Record<string, PropDefinition[]> = {
  alert: alertProps,
  button: buttonProps,
  badge: badgeProps,
  checkbox: checkboxProps,
  dialog: dialogProps,
  dropdown: dropdownProps,
  "progress-bar": progressBarProps,
  spinner: spinnerProps,
  switch: switchProps,
  tab: tabProps,
  text: textProps,
  "text-field": textFieldProps,
  "toast-options": toastOptions,
  "toast-provider": toastProviderProps,
  tooltip: tooltipProps,
  "tooltip-provider": tooltipProviderProps,
};

export interface PropsDocProps {
  /** Component name (content/props/{component}.json) */
  component: keyof typeof PROPS_MAP;
}

export function PropsDoc({ component }: PropsDocProps) {
  const props = PROPS_MAP[component];
  if (!props) return null;
  return <PropsTable props={props} />;
}
