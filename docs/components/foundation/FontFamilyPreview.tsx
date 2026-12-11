"use client";

import { fontFamily } from "pine-design-system";

const ROWS = [
  { theme: "basic", name: "sans (Inter)", key: "sans" },
  { theme: "basic", name: "mono (Roboto Mono)", key: "mono" },
  { theme: "game", name: "pixel (DungGeunMo)", key: "pixel" },
  { theme: "crayon", name: "crayon (OnGeulip Seunghun)", key: "crayon" },
] satisfies ReadonlyArray<{
  theme: string;
  name: string;
  key: keyof typeof fontFamily;
}>;

// The game and crayon fonts include Hangul, so the sample shows Korean alongside Latin.
const SAMPLE = "안녕하세요 Hello 123";

export function FontFamilyPreview() {
  return (
    <div className="my-6">
      <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4">
        {ROWS.map(({ theme, name, key }) => {
          const stack = fontFamily[key];
          return (
            <div
              key={name}
              className="p-4 px-5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-950"
            >
              <div className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                {theme}
              </div>
              <div className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                {name}
              </div>
              <div
                className="text-xl leading-relaxed text-gray-900 dark:text-gray-100 mb-3"
                style={{ fontFamily: stack }}
              >
                {SAMPLE}
              </div>
              <code className="block text-[11px] text-gray-500 dark:text-gray-400 font-mono whitespace-pre-wrap break-all">
                {stack}
              </code>
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
        The game and crayon themes show their fonts once the web fonts (DungGeunMo, OnGeulip Seunghun) have loaded.
      </p>
    </div>
  );
}
