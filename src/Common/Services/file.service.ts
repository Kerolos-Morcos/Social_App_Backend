import { s3Client } from "../Clients/s3.client.ts";
import { BadRequestException } from "../Utils/Errors/exception.error.ts";

class FileService extends s3Client {
  async uploadFile(file: Express.Multer.File, key: string) {
    if (!file || !key) throw new BadRequestException("No file or key provided");
    if (!file.mimetype || !file.path)
      throw new BadRequestException(
        "Mimetype or path is missing from the file object",
      );
    const fileKey = `${key}/${file.filename}`;
    await this.putObjectClient(fileKey, file);
    return this.getSignedUrl(fileKey);
  }

  async deleteFile(key: string) {
    if (!key) throw new BadRequestException("No key provided");
    return this.deleteObjectClient(key);
  }

  async deleteManyFiles(keys: string[]) {
    if (!keys || keys.length === 0)
      throw new BadRequestException("No keys provided");
    return this.deleteManyObjectsClient(keys);
  }
}

export default FileService;
