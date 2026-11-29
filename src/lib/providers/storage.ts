/** Phase 4 contract only. No provider request is made by this module. */
export type StorageProvider = "imgbb" | "hugging-face";
export type FileMetadata = {
  id: string;
  projectId?: string;
  provider: StorageProvider;
  visibility: "public" | "private";
  displayName: string;
  mimeType: string;
  size: number;
  uploaderUid: string;
  createdAt: string;
  scanStatus: "pending" | "clean" | "rejected" | "unscanned";
  status: "pending" | "confirmed" | "failed" | "deleted";
  /** Private references are opaque metadata IDs, never client-trusted object paths. */
  referenceId: string;
};
export type UploadOptions = {
  projectId?: string;
  signal?: AbortSignal;
  onProgress?: (percent: number) => void;
};
export interface StorageService {
  uploadPublicImage(
    file: File,
    options: UploadOptions & { approvedForPublication: true },
  ): Promise<FileMetadata>;
  uploadPrivateAttachment(
    file: File,
    options: UploadOptions & { projectId: string },
  ): Promise<FileMetadata>;
  getFileMetadata(fileId: string): Promise<FileMetadata>;
  /** Future backend proxies a download after authorizing metadata ID + membership. */
  createAuthorizedDownload(
    fileId: string,
  ): Promise<{ downloadUrl: string; expiresAt: string }>;
  deleteFile(fileId: string): Promise<void>;
}
export class NotConfiguredError extends Error {
  readonly code = "NOT_CONFIGURED";
  constructor(public readonly integration: string) {
    super(
      `${integration} is not configured. No external operation was performed.`,
    );
    this.name = "NotConfiguredError";
  }
}
const unavailable = async (): Promise<never> => {
  throw new NotConfiguredError("Secure storage backend");
};
/** Explicit disabled adapter. It never returns fake upload metadata or download URLs. */
export const storageService: StorageService = {
  uploadPublicImage: unavailable,
  uploadPrivateAttachment: unavailable,
  getFileMetadata: unavailable,
  createAuthorizedDownload: unavailable,
  deleteFile: unavailable,
};
