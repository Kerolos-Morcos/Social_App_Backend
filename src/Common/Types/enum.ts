enum genderEnum {
  MALE = "male",
  FEMALE = "female",
  OTHER = "other",
}

enum roleEnum {
  USER = "user",
  ADMIN = "admin",
}

enum tokenTypeEnum {
  ACCESS_TOKEN = "access_token",
  REFRESH_TOKEN = "refresh_token",
}

enum providersEnum {
  SYSTEM = "system",
  GOOGLE = "google",
}

enum notificationTypeEnum {
  COMMENT = "comment",
  REPLY = "reply",
}

enum conversationEnum {
  DIRECT = "direct",
  GROUP = "group",
}

const allowedExtensions = {
  image: ["png", "jpeg"],
  video: ["mp4"],
  application: ["xlsx", "pdf"],
};

const OTPExpirationTime = 300;

export {
  genderEnum,
  roleEnum,
  tokenTypeEnum,
  providersEnum,
  allowedExtensions,
  OTPExpirationTime,
  notificationTypeEnum,
  conversationEnum,
};
