// Checks the R2 bucket that holds Parley's files, with the same calls the app makes: a write, a second write that must be
// refused when the object already exists, a read, and a ranged read. It leaves nothing behind. Run it on the VM after the
// R2_* values are in /etc/parley/parley.env:
//   sudo -u parley bash -c 'set -a; . /etc/parley/parley.env; set +a; node /opt/parley/deploy/oracle/r2-check.mjs'
import { randomBytes } from "node:crypto";
import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

function setting(name) {
  const value = process.env[name]?.trim();
  if (!value) {
    console.log(`FAIL ${name} is not set`);
    process.exit(1);
  }
  return value;
}

const bucket = setting("R2_BUCKET");
const client = new S3Client({
  region: "auto",
  endpoint: setting("R2_ENDPOINT"),
  credentials: { accessKeyId: setting("R2_ACCESS_KEY_ID"), secretAccessKey: setting("R2_SECRET_ACCESS_KEY") },
});

const key = `check-${randomBytes(9).toString("hex")}`;
const data = randomBytes(4096);
let failed = 0;
const check = (ok, label) => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}`);
};

try {
  await client.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: data, ContentLength: data.byteLength, ContentType: "application/octet-stream" }));
  check(true, "a write works");

  let refused = false;
  try {
    await client.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: data, ContentLength: data.byteLength, IfNoneMatch: "*" }));
  } catch (err) {
    refused = err.$metadata?.httpStatusCode === 412;
  }
  check(refused, "a create-only write is refused when the object exists (HTTP 412)");

  const whole = await client.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
  check(Buffer.compare(Buffer.from(await whole.Body.transformToByteArray()), data) === 0, "a read returns the same bytes");

  const part = await client.send(new GetObjectCommand({ Bucket: bucket, Key: key, Range: "bytes=10-19" }));
  check(Buffer.compare(Buffer.from(await part.Body.transformToByteArray()), data.subarray(10, 20)) === 0, "a ranged read returns the right bytes");
} catch (err) {
  failed += 1;
  console.log(`FAIL ${err.name}: ${err.message}`);
} finally {
  await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key })).catch(() => {});
}

console.log(failed ? `${failed} check(s) failed` : "all checks passed");
process.exit(failed ? 1 : 0);
