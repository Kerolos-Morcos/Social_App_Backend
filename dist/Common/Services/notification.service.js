import firebaseConfig from "../../config/firebase.config.js";
class NotificationService {
    sendToDevice({ token, data }) {
        return firebaseConfig.messaging().send({ token, data });
    }
    sendToMultipleDevices(tokens, data) {
        return firebaseConfig.messaging().sendEachForMulticast({ tokens, data });
    }
    sendMultipleMessagesToSameDevice(token, data) {
        const messages = data.map((d) => ({
            token,
            data: d,
        }));
        return firebaseConfig.messaging().sendEach(messages);
    }
}
export default NotificationService;
