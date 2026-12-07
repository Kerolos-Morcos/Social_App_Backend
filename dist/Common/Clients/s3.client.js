import { S3Client as AwsS3Client, DeleteObjectCommand, DeleteObjectsCommand, GetObjectCommand, PutObjectCommand, } from "@aws-sdk/client-s3";
import envConfig from "../../config/env.config.js";
import fs from "node:fs";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
export class s3Client {
    s3Client = new AwsS3Client({
        credentials: {
            accessKeyId: envConfig.s3Bucket.accessKeyId,
            secretAccessKey: envConfig.s3Bucket.secretAccessKey,
        },
        region: envConfig.s3Bucket.bucketRegion,
    });
    bucketName = envConfig.s3Bucket.bucketName;
    // Methods
    // Upload File to S3 Bucket - PutObjectCommand (key, bucket, body, contentType"Image, Audio, Video")
    async putObjectClient(key, file) {
        const command = new PutObjectCommand({
            Key: key,
            Bucket: this.bucketName,
            Body: fs.createReadStream(file.path),
            ContentType: file.mimetype,
        });
        return this.s3Client.send(command);
    }
    // Presigned URL
    async getSignedUrl(key) {
        const command = new GetObjectCommand({
            Key: key,
            Bucket: this.bucketName,
        });
        const url = await getSignedUrl(this.s3Client, command, { expiresIn: 600 });
        return { url, key };
    }
    // Delete Object from S3 Bucket - DeleteObjectCommand (key, bucket)
    deleteObjectClient(key) {
        const command = new DeleteObjectCommand({
            Key: key,
            Bucket: this.bucketName,
        });
        return this.s3Client.send(command);
    }
    // Delete Many Objects from S3 Bucket - DeleteObjectsCommand (keys, bucket) [{key:''},{key:''}]
    async deleteManyObjectsClient(keys) {
        const command = new DeleteObjectsCommand({
            Bucket: this.bucketName,
            Delete: {
                Objects: keys.map((key) => ({ Key: key })),
            },
        });
        return this.s3Client.send(command);
    }
}
