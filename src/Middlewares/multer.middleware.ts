import multer from "multer";
import crypto from "crypto";
import { BadRequestException } from "../Common/Utils/Errors/exception.error.ts";
import { allowedExtensions } from "../Common/Types/enum.ts";
import type { Request } from "express";

export const multerUpload = () => {
  // Store the file
  const storage = multer.diskStorage({
    filename: function (req, file, cb) {
      const suffix = `${crypto.randomBytes(5).toString("hex")}-${Date.now()}`;
      cb(null, `${suffix}-${file.originalname}`);
    },
  });

  const fileFilter = (
    req: Request,
    file: Express.Multer.File,
    cb: Function,
  ) => {
    const [fileType, inputFileExtension] = file.mimetype.split("/"); // image/png -> image or png,
    const fileTypeInput = fileType as keyof typeof allowedExtensions;
    const fileExtensions = allowedExtensions[fileTypeInput]; // ['png', 'jpeg']
    if (fileExtensions?.includes(inputFileExtension ?? "")) {
      cb(null, true);
    } else {
      cb(new BadRequestException("Invalid file type"), false);
    }
  };

  return multer({ fileFilter, storage });
};
