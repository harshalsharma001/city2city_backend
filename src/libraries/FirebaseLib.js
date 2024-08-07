import admin from 'firebase-admin';
// import serviceAccount from 'firebase_service_account.json';
const serviceAccount = require('*/firebase_service_account.json');

// Initialize Firebase Admin SDK
admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
});

class FirebaseLib {

    /**
     * Send notification using Firebase Admin SDK.
     *
     * @param {string} deviceToken - The device token to which the notification should be sent.
     * @param {Object} notificationPayload - The payload of the notification.
     * @returns {Promise<Object>} - A promise that resolves with the response or error.
    */
    sendNotification(deviceToken, notificationPayload) {
        try {
            return new Promise(async (resolve, reject) => {
                // Validate notificationPayload fields for notification
                const validNotificationPayload = {};
                if (notificationPayload.title) validNotificationPayload.title = notificationPayload.title;
                if (notificationPayload.body) validNotificationPayload.body = notificationPayload.body;

                // Construct the message object
                const message = {
                    notification: validNotificationPayload,
                    data: {
                        title: notificationPayload.title,
                        description: notificationPayload.description ? notificationPayload.description.toString() : notificationPayload.description,
                        action: notificationPayload.action ? notificationPayload.action.toString() : notificationPayload.action,
                        type_id: notificationPayload.type_id ? notificationPayload.type_id.toString() : '',
                        type: notificationPayload.type ? notificationPayload.type.toString() : notificationPayload.type,
                        notification_id: notificationPayload.notification_id ? notificationPayload.notification_id.toString() : notificationPayload.notification_id
                    },
                    token: deviceToken
                };

                await admin.messaging().send(message)
                    .then((response) => {
                        console.log('Successfully sent message:', response);
                        resolve(response);
                    })
                    .catch((error) => {
                        console.log('Error sending message:', error);
                        reject(error);
                    });
            });
        } catch (error) {
            console.log(error);
        }
    }
}

module.exports = FirebaseLib;
