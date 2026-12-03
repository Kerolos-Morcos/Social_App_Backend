import nodemailer from "nodemailer";
import { emailConfig } from "../../config/email.config.ts";

export const emailTransporter = nodemailer.createTransport(emailConfig);