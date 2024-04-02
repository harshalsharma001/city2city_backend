import FCM from "fcm-node";
var fcmObj = new FCM(process.env.NOTIFICATION_KEY);
export default class FirebaseLib {

    /**
     * Send notification using Firebase.
     *
     * @param  {string} deviceToken
     * @param  {string} notificationPayload
     * @returns {Object}
     */
    sendNotification(deviceToken, notificationPayload, redirectUrl = '') {

        return new Promise((resolve, reject) => {
            var message = { //this may vary according to the message type (single recipient, multicast, topic, et cetera)
                to: deviceToken,
                collapse_key: 'your_collapse_key',
                delay_while_idle: false,
                priority: "high",
                content_available: true,
                click_action: redirectUrl,
                notification: notificationPayload,
                //{ title: 'Title of your push notification',body: 'Body of your push notification' }
                data: notificationPayload, //you can send only notification or only data(or include both)
                mutable_content: true,
                category: ''
            };

            fcmObj.send(message, function (err, response) {
                if (err) {

                    resolve(err);
                } else {

                    resolve(response);
                }
            });
        });
    }
}