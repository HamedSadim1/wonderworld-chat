import {
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { config } from "../config.js";
import { logger } from "../lib/logger.js";
import type { ConversationMessage } from "../repositories/conversation.repository.js";

let client: S3Client | null = null;

const settings = () => config.neon.storage;

/** True when the S3 settings that `neon deploy` pulls are present. */
export const isStorageEnabled = (): boolean =>
  Boolean(settings().endpoint && settings().accessKeyId);

const getClient = (): S3Client => {
  if (!client) {
    client = new S3Client({
      region: settings().region,
      endpoint: settings().endpoint,
      credentials: {
        accessKeyId: settings().accessKeyId,
        secretAccessKey: settings().secretAccessKey,
      },
      // Neon object storage serves path-style URLs only.
      forcePathStyle: true,
    });
  }
  return client;
};

const keyFor = (conversationId: string): string =>
  `conversations/${conversationId}.json`;

/** Write a conversation to the branch bucket and return a download link. */
export const exportConversation = async (
  conversationId: string,
  messages: ConversationMessage[]
): Promise<{ url: string; key: string }> => {
  const bucket = settings().bucket;
  const key = keyFor(conversationId);

  // The link downloads a file; without this the browser shows raw JSON.
  const fileName = `gesprek-${conversationId.slice(0, 8)}.json`;
  const disposition = `attachment; filename="${fileName}"`;

  await getClient().send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: JSON.stringify({ conversationId, messages }, null, 2),
      ContentType: "application/json",
      ContentDisposition: disposition,
      CacheControl: "private, max-age=0",
    })
  );

  const url = await getSignedUrl(
    getClient(),
    new GetObjectCommand({
      Bucket: bucket,
      Key: key,
      ResponseContentDisposition: disposition,
      ResponseContentType: "application/json",
    }),
    { expiresIn: 3600 }
  );

  logger.info({ conversationId, key }, "Exported a conversation to storage");
  return { url, key };
};
