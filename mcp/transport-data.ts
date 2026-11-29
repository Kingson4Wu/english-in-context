import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";

function dataLocation(entry: string) {
  const bundled = new URL("./data/", entry);
  return existsSync(new URL("index.json", bundled)) ? bundled : new URL("../dist/ai/data/", entry);
}

export function readData(entry: string) {
  const root = dataLocation(entry);
  return (file: string) => readFile(new URL(file, root), "utf8");
}
