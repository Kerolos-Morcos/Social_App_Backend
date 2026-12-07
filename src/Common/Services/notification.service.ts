import firebaseConfig from "../../config/firebase.config.ts";
import type { IMessagePayload } from "../Types/interfaces.types.ts";

class NotificationService {
  sendToDevice({ token, data }: IMessagePayload) {
    return firebaseConfig.messaging().send({ token, data });
  }

  sendToMultipleDevices(
    tokens: string[],
    data: {
      body: string;
      title: string;
    },
  ) {
    return firebaseConfig.messaging().sendEachForMulticast({ tokens, data });
  }

  sendMultipleMessagesToSameDevice(
    token: string,
    data: { body: string; title: string }[],
  ) {
    const messages = data.map((d) => ({
      token,
      data: d,
    }));
    return firebaseConfig.messaging().sendEach(messages);
  }
}

export default NotificationService;
