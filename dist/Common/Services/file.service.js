import { s3Client } from "../Clients/s3.client.js";
import { BadRequestException } from "../Utils/Errors/exception.error.js";
class FileService extends s3Client {
    async uploadFile(file, key) {
        if (!file || !key)
            throw new BadRequestException("No file or key provided");
        if (!file.mimetype || !file.path)
            throw new BadRequestException("Mimetype or path is missing from the file object");
        const fileKey = `${key}/${file.filename}`;
        await this.putObjectClient(fileKey, file);
        return this.getSignedUrl(fileKey);
    }
    async deleteFile(key) {
        if (!key)
            throw new BadRequestException("No key provided");
        return this.deleteObjectClient(key);
    }
    async deleteManyFiles(keys) {
        if (!keys || keys.length === 0)
            throw new BadRequestException("No keys provided");
        return this.deleteManyObjectsClient(keys);
    }
}
export default FileService;
