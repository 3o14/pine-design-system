/**
 * Pixel ring for the game theme Spinner.
 *
 * The ring is drawn on an 8×8 grid, so one cell is the spinner size divided by 8 (2px, 3px
 * and 4px for small, medium and large: the same as the ring width). At this resolution a
 * pixel circle and an octagon are the same shape.
 *
 * Each lit cell is one mask layer: a solid gradient the size of a cell, placed at the cell's
 * offset. Masks carry only shape, so the colors still come from the Spinner's track and arc
 * variables. Gradients are used instead of an SVG data URI because the build rejects data:
 * URLs in the shipped CSS (scripts/check-font-urls.mjs guards against inlined fonts).
 */

type Cell = readonly [x: number, y: number];

/** Grid size, in cells, on both axes */
export const GRID = 8;

/** Ring cells, clockwise from the top center */
export const RING_CELLS: ReadonlyArray<Cell> = [
	[4, 0], [5, 0], [6, 1], [7, 2], [7, 3], [7, 4], [7, 5], [6, 6],
	[5, 7], [4, 7], [3, 7], [2, 7], [1, 6], [0, 5], [0, 4], [0, 3],
	[0, 2], [1, 1], [2, 0], [3, 0],
];

/** Arc length in cells: a quarter of the ring */
export const ARC_LENGTH = RING_CELLS.length / 4;

/** Animation frames: the arc moves one cell per frame, so one per ring cell */
export const FRAME_COUNT = RING_CELLS.length;

/** Cells lit in frame `frame`: ARC_LENGTH cells starting at that ring position */
export const arcCells = (frame: number): Cell[] =>
	Array.from(
		{ length: ARC_LENGTH },
		(_, i) => RING_CELLS[(frame + i) % RING_CELLS.length],
	);

/** Checkerboard dither along the ring: every other cell */
export const ditherCells = (): Cell[] => RING_CELLS.filter((_, i) => i % 2 === 0);

/** mask-position list that places one layer on each cell */
export const cellPositions = (cells: ReadonlyArray<Cell>, cellSize: string) =>
	cells
		.map(([x, y]) => `calc(${cellSize} * ${x}) calc(${cellSize} * ${y})`)
		.join(", ");

/** Mask declarations that light `cells`, one cell-sized layer per cell */
export const cellMask = (cells: ReadonlyArray<Cell>, cellSize: string) => ({
	maskImage: Array(cells.length).fill("linear-gradient(#000 0 0)").join(", "),
	maskSize: `${cellSize} ${cellSize}`,
	maskRepeat: "no-repeat",
	maskPosition: cellPositions(cells, cellSize),
});

/**
 * Keyframes that walk the arc around the ring. The arc has ARC_LENGTH layers, and each
 * frame moves them to the next cells. Play them with step-end so each frame holds until
 * the next one, and 100% returns to frame 0 for a seamless loop.
 */
export const arcKeyframes = (cellSize: string) => {
	const frames: Record<string, { maskPosition: string }> = {};
	for (let frame = 0; frame < FRAME_COUNT; frame++) {
		const offset = `${(frame * 100) / FRAME_COUNT}%`;
		frames[frame === 0 ? "0%, 100%" : offset] = {
			maskPosition: cellPositions(arcCells(frame), cellSize),
		};
	}
	return frames;
};
