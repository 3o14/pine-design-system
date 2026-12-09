import { describe, it, expect } from "vitest";
import {
	ARC_LENGTH,
	FRAME_COUNT,
	GRID,
	RING_CELLS,
	arcCells,
	arcKeyframes,
	cellMask,
	cellPositions,
	ditherCells,
} from "./pixelRing";

const key = ([x, y]: readonly [number, number]) => `${x},${y}`;

describe("pixelRing", () => {
	describe("ring shape", () => {
		it("keeps every cell inside the grid", () => {
			for (const [x, y] of RING_CELLS) {
				expect(x).toBeGreaterThanOrEqual(0);
				expect(x).toBeLessThan(GRID);
				expect(y).toBeGreaterThanOrEqual(0);
				expect(y).toBeLessThan(GRID);
			}
		});

		it("lists each cell once", () => {
			expect(new Set(RING_CELLS.map(key)).size).toBe(RING_CELLS.length);
		});

		it("forms a closed path where each cell touches the next", () => {
			RING_CELLS.forEach(([x, y], i) => {
				const [nx, ny] = RING_CELLS[(i + 1) % RING_CELLS.length];
				expect(Math.max(Math.abs(nx - x), Math.abs(ny - y))).toBe(1);
			});
		});

		it("is symmetric on both axes", () => {
			const cells = new Set(RING_CELLS.map(key));
			for (const [x, y] of RING_CELLS) {
				expect(cells.has(`${GRID - 1 - x},${y}`)).toBe(true);
				expect(cells.has(`${x},${GRID - 1 - y}`)).toBe(true);
			}
		});
	});

	describe("arc frames", () => {
		it("moves the arc forward one cell per frame", () => {
			expect(arcCells(1).slice(0, -1)).toEqual(arcCells(0).slice(1));
		});

		it("wraps past the last ring cell", () => {
			const last = arcCells(FRAME_COUNT - 1);
			expect(last).toHaveLength(ARC_LENGTH);
			expect(last[1]).toEqual(RING_CELLS[0]);
		});

		it("returns to the first frame after a full revolution", () => {
			expect(arcCells(FRAME_COUNT)).toEqual(arcCells(0));
		});
	});

	describe("masks", () => {
		const layers = (mask: { maskImage: string }) =>
			mask.maskImage.split("linear-gradient").length - 1;

		it("dithers every other ring cell", () => {
			expect(ditherCells()).toHaveLength(RING_CELLS.length / 2);
			expect(layers(cellMask(ditherCells(), "3px"))).toBe(RING_CELLS.length / 2);
		});

		it("gives each cell a layer at its offset", () => {
			const mask = cellMask([[2, 7]], "3px");
			expect(mask.maskPosition).toBe("calc(3px * 2) calc(3px * 7)");
			expect(mask.maskSize).toBe("3px 3px");
		});

		it("positions as many layers as it draws", () => {
			const mask = cellMask(RING_CELLS, "3px");
			expect(mask.maskPosition.split(", ")).toHaveLength(layers(mask));
		});
	});

	describe("arc keyframes", () => {
		const frames = arcKeyframes("3px");

		it("has one keyframe per frame, with 100% back at the first frame", () => {
			expect(Object.keys(frames)).toHaveLength(FRAME_COUNT);
			expect(frames["0%, 100%"].maskPosition).toBe(cellPositions(arcCells(0), "3px"));
		});

		it("spaces frames evenly", () => {
			expect(frames["5%"].maskPosition).toBe(cellPositions(arcCells(1), "3px"));
			expect(frames["95%"].maskPosition).toBe(
				cellPositions(arcCells(FRAME_COUNT - 1), "3px"),
			);
		});

		it("moves every arc layer in each frame", () => {
			for (const { maskPosition } of Object.values(frames)) {
				expect(maskPosition.split(", ")).toHaveLength(ARC_LENGTH);
			}
		});
	});
});
