export const zIndex = {
	dropdown: 1000,
	dialogBackdrop: 9999,
	dialog: 10000,
	/** Above dialogs, so a toast fired from a dialog isn't covered by it. */
	toast: 10001,
	tooltip: 10002,
} as const;
