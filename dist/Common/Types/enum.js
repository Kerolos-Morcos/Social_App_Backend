var genderEnum;
(function (genderEnum) {
    genderEnum["MALE"] = "male";
    genderEnum["FEMALE"] = "female";
    genderEnum["OTHER"] = "other";
})(genderEnum || (genderEnum = {}));
var roleEnum;
(function (roleEnum) {
    roleEnum["USER"] = "user";
    roleEnum["ADMIN"] = "admin";
})(roleEnum || (roleEnum = {}));
var tokenTypeEnum;
(function (tokenTypeEnum) {
    tokenTypeEnum["ACCESS_TOKEN"] = "access_token";
    tokenTypeEnum["REFRESH_TOKEN"] = "refresh_token";
})(tokenTypeEnum || (tokenTypeEnum = {}));
var providersEnum;
(function (providersEnum) {
    providersEnum["SYSTEM"] = "system";
    providersEnum["GOOGLE"] = "google";
})(providersEnum || (providersEnum = {}));
var notificationTypeEnum;
(function (notificationTypeEnum) {
    notificationTypeEnum["COMMENT"] = "comment";
    notificationTypeEnum["REPLY"] = "reply";
})(notificationTypeEnum || (notificationTypeEnum = {}));
var conversationEnum;
(function (conversationEnum) {
    conversationEnum["DIRECT"] = "direct";
    conversationEnum["GROUP"] = "group";
})(conversationEnum || (conversationEnum = {}));
const allowedExtensions = {
    image: ["png", "jpeg"],
    video: ["mp4"],
    application: ["xlsx", "pdf"],
};
const OTPExpirationTime = 300;
export { genderEnum, roleEnum, tokenTypeEnum, providersEnum, allowedExtensions, OTPExpirationTime, notificationTypeEnum, conversationEnum, };
