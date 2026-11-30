import crypto from "crypto";
import bcrypt from "bcrypt";
import envConfig from "../../config/env.config.js";
import { BadRequestException } from "../Utils/Errors/exception.error.js";

class SecurityService {
  enc_key = envConfig.encryption.ENCRYPTION_KEY;
  ENCRYPTION_KEY = Buffer.from(this.enc_key, "hex");
  IV_LENGTH = envConfig.encryption.IV_LENGTH;

  // function to encrypt
  encrypt = (plainText: string): string => {
    const iv = crypto.randomBytes(this.IV_LENGTH); // Buffer
    const cipher = crypto.createCipheriv(
      "aes-256-cbc",
      this.ENCRYPTION_KEY,
      iv,
    );
    let encrypted = cipher.update(plainText, "utf8", "hex");
    encrypted += cipher.final("hex");

    return `${iv.toString("hex")}:${encrypted}`;
  };

  // function to decrypt
  decrypt = (cipher: string): string => {
    const [ivHex, encrypted] = cipher.split(":");
    if (!ivHex || !encrypted) {
      throw new BadRequestException("Invalid cipher format");
    }
    const iv = Buffer.from(ivHex, "hex");
    const decipher = crypto.createDecipheriv(
      "aes-256-cbc",
      this.ENCRYPTION_KEY,
      iv,
    );
    let decrypted = decipher.update(encrypted, "hex", "utf8");
    decrypted += decipher.final("utf8");

    return decrypted;
  };

  // Hashing password
  hashing = (plainText: string | Buffer): Promise<string> =>
    bcrypt.hash(plainText, 10);

  // Verifying password by comparing plain text password with hashed password
  verifying = (hash: string, plainText: string): Promise<boolean> =>
    bcrypt.compare(plainText, hash);
}

export default new SecurityService();
