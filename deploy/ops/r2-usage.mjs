// Sums the objects in each bucket (count and bytes), as Prometheus lines.
import { ListObjectsV2Command, S3Client } from "@aws-sdk/client-s3";
const s3 = new S3Client({ region: "auto", endpoint: process.env.R2_ENDPOINT, credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY } });
for (const bucket of ["parley-media", "parley-db"]) {
  let bytes = 0, count = 0, token;
  do {
    const r = await s3.send(new ListObjectsV2Command({ Bucket: bucket, ContinuationToken: token }));
    for (const o of r.Contents ?? []) { bytes += o.Size ?? 0; count += 1; }
    token = r.IsTruncated ? r.NextContinuationToken : undefined;
  } while (token);
  console.log(`parley_r2_bytes{bucket="${bucket}"} ${bytes}`);
  console.log(`parley_r2_objects{bucket="${bucket}"} ${count}`);
}
