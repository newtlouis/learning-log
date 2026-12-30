import {
  BlobSASPermissions,
  BlobServiceClient,
  StorageSharedKeyCredential,
  generateBlobSASQueryParameters,
  type ContainerClient,
} from "@azure/storage-blob";

// Azurite always uses this well-known development account. It is public, not a secret.
export const DEV_ACCOUNT = "devstoreaccount1";
export const DEV_KEY =
  "Eby8vdM02xNOcqFlqUwJPLlmEtlCDXJ1OUzFT50uSRZ6IFsuFq2UVErCz4I6tq/K1SZFPTOtr/KBHBeksoGMGw==";

export interface StorageConfig {
  blobEndpoint: string; // e.g. http://127.0.0.1:10100/devstoreaccount1
  accountName: string;
  accountKey: string;
  container: string;
}

export const defaultConfig: StorageConfig = {
  blobEndpoint: `http://127.0.0.1:10100/${DEV_ACCOUNT}`,
  accountName: DEV_ACCOUNT,
  accountKey: DEV_KEY,
  container: "quotes",
};

export class QuoteStorage {
  private readonly credential: StorageSharedKeyCredential;
  private readonly container: ContainerClient;

  constructor(private readonly config: StorageConfig) {
    this.credential = new StorageSharedKeyCredential(config.accountName, config.accountKey);
    this.container = new BlobServiceClient(config.blobEndpoint, this.credential).getContainerClient(
      config.container,
    );
  }

  // The container is private: no public access level is set.
  async init(): Promise<void> {
    await this.container.createIfNotExists();
  }

  async upload(blobName: string, content: Buffer, contentType = "application/pdf"): Promise<void> {
    await this.container
      .getBlockBlobClient(blobName)
      .uploadData(content, { blobHTTPHeaders: { blobContentType: contentType } });
  }

  /**
   * A SAS URL gives read access to ONE blob, for a short time. The signature is computed locally
   * with the account key: no call to Azure is made. `now` is a parameter so tests control time.
   */
  createReadLink(blobName: string, ttlSeconds: number, now: Date = new Date()): string {
    if (ttlSeconds <= 0 || ttlSeconds > 3600) {
      throw new RangeError("ttlSeconds must be between 1 and 3600");
    }
    const sas = generateBlobSASQueryParameters(
      {
        containerName: this.config.container,
        blobName,
        permissions: BlobSASPermissions.parse("r"), // read only
        // Start 5 minutes in the past to tolerate clock skew between servers.
        startsOn: new Date(now.getTime() - 5 * 60_000),
        expiresOn: new Date(now.getTime() + ttlSeconds * 1000),
      },
      this.credential,
    ).toString();
    return `${this.container.getBlockBlobClient(blobName).url}?${sas}`;
  }
}
