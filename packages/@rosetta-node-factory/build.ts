import { inspect } from "node:util";

export {};

if (typeof Bun !== "undefined") {
  await Bun.build({
    entrypoints: ["lib/index.ts"],
    target: "browser",
    format: "esm",
    banner: "// Made with [bun](https://bun.sh) ❤️ 🍞",
    define: {
      "process.env.NODE_ENV": `"production"`,
    },
    env: "inline",
    packages: "external",
    metafile: true,
    minify: false,
    naming: {
      entry: "index.js",
    },
    outdir: "out",
    sourcemap: "linked",
    root: "./lib",
    splitting: false,
    tsconfig: "./tsconfig.build.json",
  })
    .then((result) => {
      console.log("Build success", inspect(result, false, null, true));
    })
    .catch((err) => {
      console.error("Build failed", err);
      process.exit(1);
    });
}
