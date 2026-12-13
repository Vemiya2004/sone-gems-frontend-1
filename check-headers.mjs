import { readFileSync } from "node:fs";
const rule = JSON.parse(readFileSync(new URL("./cloudflare-headers.json", import.meta.url), "utf8"));
for (const host of ["sonegems.store","www.sonegems.store"]) {
  const response = await fetch("https://" + host + "/", {redirect:"manual",signal:AbortSignal.timeout(20000)});
  console.log(host, response.status);
  if (response.status >= 400) process.exitCode = 1;
  for (const [key,{value}] of Object.entries(rule.action_parameters.headers)) {
    const actual = response.headers.get(key);
    console.log(key, actual === value ? "OK" : actual ?? "missing");
    if (actual !== value) process.exitCode = 1;
  }
}
