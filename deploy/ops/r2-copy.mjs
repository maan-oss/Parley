// Copies the ops files (reports and the weekly encrypted database copy) to R2 under ops/, skipping ones already there.
import fs from "node:fs";
import path from "node:path";
import { HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
const s3 = new S3Client({ region: "auto", endpoint: process.env.R2_ENDPOINT, credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY } });
const root = "/var/lib/parley-ops/out";
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
for (const file of walk(root)) {
  const key = "ops/" + path.relative(root, file);
  if (key.endsWith("index.json")) continue;
  const size = fs.statSync(file).size;
  const there = await s3.send(new HeadObjectCommand({ Bucket: "parley-db", Key: key })).then((h) => h.ContentLength, () => -1);
  if (there === size) continue;
  await s3.send(new PutObjectCommand({ Bucket: "parley-db", Key: key, Body: fs.readFileSync(file) }));
}
