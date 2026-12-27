// Makes a script or stylesheet smaller:  node scripts/minify.mjs js|css < in > out      (used by client-src/gen/build_prod.py)
import { transform } from "esbuild";
let src = "";
process.stdin.setEncoding("utf8");
for await (const c of process.stdin) src += c;
const css = process.argv[2] === "css";
const r = await transform(src, { loader: css ? "css" : "js", minify: true, charset: "utf8", legalComments: css ? "none" : "inline", ...(css ? {} : { target: "es2018" }) });
process.stdout.write(r.code);
