import { test } from "node:test";
import assert from "node:assert/strict";
import {
  NotConfiguredError,
  storageService,
} from "../src/lib/providers/storage";
test("uploads fail closed, never confirming a provider write", async () => {
  await assert.rejects(
    storageService.uploadPrivateAttachment({} as File, { projectId: "test" }),
    NotConfiguredError,
  );
  await assert.rejects(
    storageService.uploadPublicImage({} as File, {
      approvedForPublication: true,
    }),
    NotConfiguredError,
  );
});
test("download, metadata and deletion fail closed without a backend", async () => {
  for (const action of [
    storageService.createAuthorizedDownload,
    storageService.getFileMetadata,
    storageService.deleteFile,
  ])
    await assert.rejects(action("untrusted-file-id"), {
      code: "NOT_CONFIGURED",
    });
});
