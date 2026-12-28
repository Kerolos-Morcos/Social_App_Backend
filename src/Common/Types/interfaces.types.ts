import type {
  Jwt,
  JwtPayload,
  PublicKey,
  Secret,
  SignOptions,
  VerifyOptions,
} from "jsonwebtoken";
import type {
  conversationEnum,
  genderEnum,
  notificationTypeEnum,
  providersEnum,
  roleEnum,
  tokenTypeEnum,
} from "./enum.ts";
import type { Document, QueryOptions, Types } from "mongoose";
import type { Request } from "express";

export interface IGenerateTokenPayload {
  payload: string | object | Buffer;
  options?: SignOptions;
  role: roleEnum;
  tokenType: tokenTypeEnum;
}

export interface IVerifyTokenPayload {
  token: string;
  secret: Secret | PublicKey;
  options?: VerifyOptions;
}

export interface IDecodeTokenPayload {
  token: string;
  tokenType: tokenTypeEnum;
}

export interface ISignaturePayload {
  role: string;
  tokenType: tokenTypeEnum;
}

export interface ISignature {
  ACCESS_TOKEN_SECRET: string;
  REFRESH_TOKEN_SECRET: string;
  ACCESS_TOKEN_EXPIRATION_TIME: string;
  REFRESH_TOKEN_EXPIRATION_TIME: string;
}

export interface IUser extends Document {
  firstName: string;
  lastName: string;
  email: string;
  password?: string;
  age?: number | undefined;
  gender?: genderEnum | undefined;
  phoneNumber?: string | undefined;
  role: roleEnum;
  googleSub?: string;
  provider: providersEnum;
  isEmailVerified: boolean;
  profilePicture?: string;
  coverPictures?: string[];
  isTwoFactorEnabled: boolean;
  fullName: string;
  followers: Types.ObjectId[];
  following: Types.ObjectId[];
  isPrivate: boolean;
  fcmToken?: string | null;
}

export interface IAuthRequest extends Request {
  authUser?: IUser;
  accessTokenData?: JwtPayload;
  refreshTokenData?: JwtPayload;
}

export interface IValidationRequest<T = unknown> extends Request {
  result?: T;
}

export interface IMessagePayload {
  token: string;
  data: {
    body: string;
    title: string;
  };
}

export interface IPost extends Document {
  issuer: Types.ObjectId;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IComment extends Document {
  postId: Types.ObjectId;
  commenter: Types.ObjectId;
  comment: string;
  createdAt: Date;
  updatedAt: Date;
  parentId: Types.ObjectId | null;
}

export type CommentWithReplies = {
  _id: Types.ObjectId;
  parentId: Types.ObjectId | null;
  replies: CommentWithReplies[]; // Recursive Type
};

export interface INotification extends Document {
  recipientId: Types.ObjectId;
  senderId: Types.ObjectId;
  type: notificationTypeEnum;
  targetId: Types.ObjectId;
  isSeen: boolean;
  createdAt: Date;
}

export type PaginationOptions<T> = QueryOptions<T> & {
  page?: number;
  limit?: number;
};

export interface IConversation extends Document {
  type: conversationEnum;
  name?: string;
  members: Types.ObjectId[];
}

export interface IMessage {
  text: string;
  conversationId: Types.ObjectId;
  senderId: Types.ObjectId;
  attachments?: string[];
}

export type IVerifyTokenResponse = string | JwtPayload | Jwt;
