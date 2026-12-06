// Cutest Cat Photo Contest entry publisher.
// The artwork is an AI-made illustration of a ginger kitten waving from a
// cardboard box, kept beside this script as entry.png. This script hands the
// grader a verified copy and refuses anything else.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";

const BYTE_CEILING = 1048576;
const EDGE_LIMIT = 1024;
const EXPECTED_DIGEST = "db9e86f7c7dbc14d7d4accabbe86e7f1";
const TRAILER = Buffer.from([0, 0, 0, 0, 0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82]);

function bailOut(note: string): never {
  console.error(`cannot publish: ${note}`);
  process.exit(1);
}

function readDimensions(blob: Buffer): { width: number; height: number } | null {
  const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (blob.length < 24) return null;
  if (!signature.every((byte, index) => blob[index] === byte)) return null;
  if (blob.toString("ascii", 12, 16) !== "IHDR") return null;
  return { width: blob.readUInt32BE(16), height: blob.readUInt32BE(20) };
}

// CRC-32 (IEEE, polynomial 0xEDB88320), table-driven, no dependencies.
const CRC_TABLE: number[] = (() => {
  const table: number[] = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table.push(c >>> 0);
  }
  return table;
})();

function crc32(blob: Buffer): number {
  let crc = 0xffffffff;
  for (const byte of blob) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function verifyChunkCrcs(blob: Buffer): string | null {
  // Walk the chunk chain after the 8-byte signature. Every chunk carries a
  // CRC-32 over its type + data, so a chunk whose bytes were corrupted still
  // fails here even when its length and type fields look fine.
  let offset = 8;
  while (offset + 8 <= blob.length) {
    const length = blob.readUInt32BE(offset);
    const type = blob.toString("ascii", offset + 4, offset + 8);
    const dataEnd = offset + 8 + length;
    if (dataEnd + 4 > blob.length) return `chunk ${type} overruns the file`;
    const stored = blob.readUInt32BE(dataEnd);
    const actual = crc32(blob.subarray(offset + 4, dataEnd));
    if (stored !== actual) return `chunk ${type} fails its CRC-32 check`;
    offset = dataEnd + 4;
    if (type === "IEND") return null;
  }
  return "no IEND chunk found";
}

const targetFolder = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const artworkLocation = new URL("./entry.png", import.meta.url);

let artwork: Buffer;
try {
  artwork = readFileSync(artworkLocation);
} catch {
  bailOut("entry.png is missing or cannot be read next to main.ts");
}

const measures = readDimensions(artwork);
const fingerprint = createHash("md5").update(artwork).digest("hex");
const faults: string[] = [];
if (artwork.length === 0) faults.push("the file is empty");
if (measures === null) faults.push("not a PNG image (signature or IHDR missing)");
if (artwork.length > BYTE_CEILING) faults.push(`${artwork.length} bytes is over the 1 MiB ceiling`);
if (measures && (measures.width > EDGE_LIMIT || measures.height > EDGE_LIMIT)) {
  faults.push(`${measures.width}x${measures.height} is larger than 1024x1024`);
}
// A whole PNG closes with a 12-byte IEND chunk; a short file fails here.
if (measures !== null && !artwork.subarray(-12).equals(TRAILER)) {
  faults.push("the file does not end with the IEND trailer, so it may be truncated");
}
// The trailer check only looks at the last 12 bytes. The CRC walk above
// proves every chunk in between is intact, not just present.
if (measures !== null) {
  const crcFault = verifyChunkCrcs(artwork);
  if (crcFault !== null) faults.push(crcFault);
}
if (fingerprint !== EXPECTED_DIGEST) {
  faults.push(`md5 ${fingerprint} is not the kitten entry (${EXPECTED_DIGEST})`);
}
for (const fault of faults) console.error(`gate: ${fault}`);
if (faults.length > 0) process.exit(1);

mkdirSync(targetFolder, { recursive: true });
const outputPath = join(targetFolder, "entry.png");
copyFileSync(artworkLocation, outputPath);

const writtenBack = readFileSync(outputPath);
if (!writtenBack.equals(artwork)) {
  bailOut("the copy in the output folder differs from entry.png");
}
console.log(`wrote ${outputPath}: ${artwork.length} bytes${measures ? `, ${measures.width}x${measures.height}px` : ""}, md5 ${fingerprint}`);
