import "server-only";
import { AwsClient } from "aws4fetch";
import { editorialMode } from "../cms/profile";
import { qaCmsEnabled } from "../firebase/local-cms";

type R2Config = { origin: string; bucket: string; accessKeyId: string; secretAccessKey: string };

function config(): R2Config | null {
  if (qaCmsEnabled() && process.env.TUCS_QA_SERVICE_MEDIA === "1") {
    return { origin: "http://127.0.0.1:3281", bucket: "tucs-media-qa", accessKeyId: "fixture", secretAccessKey: "local-only" };
  }
  if (editorialMode() !== "production" || process.env.TUCS_R2_SERVICE_MEDIA !== "private") return null;
  const account = process.env.R2_ACCOUNT_ID?.trim();
  const endpoint = process.env.R2_ENDPOINT?.trim() || (account ? `https://${account}.r2.cloudflarestorage.com` : "");
  const host = /^https:\/\/([0-9a-f]{32})(?:\.(?:eu|fedramp))?\.r2\.cloudflarestorage\.com\/?$/.exec(endpoint);
  const namedBucket = process.env.R2_BUCKET_NAME?.trim();
  const legacyBucket = process.env.R2_BUCKET?.trim();
  const bucket = namedBucket || legacyBucket || "";
  const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim();
  if (!host || (account && account !== host[1]) || (namedBucket && legacyBucket && namedBucket !== legacyBucket) ||
      !/^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/.test(bucket) || !/^[a-f0-9]{32}$/i.test(accessKeyId ?? "") ||
      !/^[a-f0-9]{64}$/i.test(secretAccessKey ?? "")) return null;
  return { origin: endpoint.replace(/\/$/, ""), bucket, accessKeyId: accessKeyId!, secretAccessKey: secretAccessKey! };
}

export function serviceImageStorageAvailable() {
  return config() !== null;
}

export function serviceImageStore() {
  const settings = config();
  if (!settings) return null;
  const { origin, bucket, accessKeyId, secretAccessKey } = settings;
  const signed = new AwsClient({ accessKeyId, secretAccessKey, service: "s3", region: "auto", retries: 0 });
  return {
    async object(key: string, { data, signal }: { data?: Uint8Array<ArrayBuffer>; signal?: AbortSignal } = {}) {
      const path = key.split("/").map(encodeURIComponent).join("/");
      const url = `${origin}/${bucket}/${path}`;
      const options = {
        signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(7000)]) : AbortSignal.timeout(7000),
        redirect: "error",
        cache: "no-store",
      } as const;
      if (!data) return signed.fetch(url, { ...options, method: "GET" });

      // Next can rebuild a Request body as a chunked stream. R2 requires a fixed length for PutObject.
      const { headers } = await signed.sign(url, {
        method: "PUT",
        body: data,
        headers: { "Content-Type": "image/webp", "Content-Length": String(data.byteLength), "If-None-Match": "*" },
        aws: { allHeaders: true },
      });
      return fetch(url, { ...options, method: "PUT", headers, body: data });
    },
  };
}

export function serviceImageKey(slug: string, id: string) {
  return `tucs-cms/v1/services/${slug}/${id}.webp`;
}
