import app from "~/index";
import request from 'supertest';
import path from "path";
import { LocalStorage } from "node-localstorage";
// import commonHelpers from '~/helpers/commonHelpers';

const fs = require('fs'),
    container = require('~/dependency'),
    BaseModel = container.resolve("BaseModel"),
    commonHelpers = container.resolve("commonHelpers"),
    tableConstants = container.resolve("tableConstants"),
    commonConstants = container.resolve("commonConstants");

var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    apiHeader = JSON.parse(localStorage.getItem('apiHeader')),
    normalDriverDetail = JSON.parse(localStorage.getItem('userDetails')).normalDriverDetail,
    job_id;

describe('Driver job test cases', () => {

    /*****************************************************************************************/
    // Driver login
    test('test endpoint /driver-api/v1/login when enter correct email and login successfully', async () => {
        var data = { ...normalDriverDetail }
        let sendData = { signup_type: data.signup_type, email: 'mindiii@malinator.com', password: data.password };

        const response = await request(app).post('/driver-api/v1/login').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(resBody.code).toBe(200);
        apiHeader['access-token'] = response.body.data.token;
        localStorage.setItem('apiHeader', JSON.stringify(apiHeader));
    });

    /*****************************************************************************************/
    // Test cases for Driver job list API
    test('test endpoint /driver-api/v1/job-list when any header missing or entered wrong', async () => {
        const response = await request(app).get('/driver-api/v1/job-list'); // set header send body data 

        expect(response.body.code).toBe(100);
        // expect(response.body.code).toBe(100);
    });

    test('test endpoint /driver-api/v1/job-list when any key is missing', async () => {
        const response = await request(app).get('/driver-api/v1/job-list').set(apiHeader); // set header send body data 

        expect(response.body.code).toBe(105);
    });

    test('test endpoint /driver-api/v1/job-list for pending list test success response', async () => {
        const response = await request(app).get(`/driver-api/v1/job-list`).set(apiHeader).query({ 'type': 'pending' });

        job_id = response.body.data.jobList[0].id;
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty('data');
    });

    /*****************************************************************************************/
    test('test endpoint /driver-api/v1/job-details when any header missing or entered wrong', async () => {
        const response = await request(app).get(`/driver-api/v1/job-details/${job_id}`).set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /driver-api/v1/job-details when job detail fetched successfully', async () => {
        const response = await request(app).get(`/driver-api/v1/job-details/${job_id}`).set(apiHeader)
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");

    });

    /*****************************************************************************************/
    test('test endpoint /driver-api/v1/job-request-status when any header missing or entered wrong', async () => {
        const response = await request(app).put(`/driver-api/v1/job-request-status/${job_id}`).set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /driver-api/v1/job-request-status when any keys are missing in from body ', async () => {
        const response = await request(app).put(`/driver-api/v1/job-request-status/${job_id}`).set(apiHeader).send();
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /driver-api/v1/job-request-status when job id is invalid', async () => {
        const response = await request(app).put(`/driver-api/v1/job-request-status/${job_id}a`).set(apiHeader).send({ 'request_status': 'accept' });
        expect(response.body.code).toBe(187);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /driver-api/v1/job-request-status when job is accepted successfully', async () => {
        const response = await request(app).put(`/driver-api/v1/job-request-status/${job_id}`).set(apiHeader).send({ 'request_status': 'accept' });
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /driver-api/v1/job-list for current list test success response', async () => {
        const response = await request(app).get(`/driver-api/v1/job-list`).set(apiHeader).query({ 'type': 'current' });

        job_id = response.body.data.jobList[0].id;
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty('data');
    });

    /*****************************************************************************************/
    test('test endpoint /driver-api/v1/track-job-status when any header missing or entered wrong', async () => {
        const response = await request(app).patch(`/driver-api/v1/track-job-status`).set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /driver-api/v1/track-job-status when any keys are missing in from body ', async () => {
        const response = await request(app).patch(`/driver-api/v1/track-job-status`).set(apiHeader).send();
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /driver-api/v1/track-job-status when job id is invalid', async () => {
        const response = await request(app).patch(`/driver-api/v1/track-job-status`).set(apiHeader).send({ 'job_id': job_id + 'a', 'action': 'start' });
        expect(response.body.code).toBe(187);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /driver-api/v1/track-job-status when job is accepted successfully', async () => {
        const response = await request(app).patch(`/driver-api/v1/track-job-status`).set(apiHeader).send({ 'job_id': job_id, 'action': 'start' });
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");

    }, 10000);

    test('test endpoint /driver-api/v1/track-job-status when request already exist', async () => {
        const response = await request(app).patch(`/driver-api/v1/track-job-status`).set(apiHeader).send({ 'job_id': job_id, 'action': 'start' });
        expect(response.body.code).toBe(188);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /driver-api/v1/track-job-status when job is pickedup but image is required', async () => {
        const response = await request(app).patch(`/driver-api/v1/track-job-status`).set(apiHeader).send({ 'job_id': job_id, 'action': 'pickup' });
        expect(response.body.code).toBe(216);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /driver-api/v1/track-job-status when job is pickedup successfully', async () => {

        const imageBuffer = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));
        const response = await request(app).patch(`/driver-api/v1/track-job-status`).set(apiHeader).field({ 'job_id': job_id, 'action': 'pickup' }).attach('image', imageBuffer, 'test_image.png');
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");
    }, 10000);

    test('test endpoint /driver-api/v1/track-job-status when stop action is required', async () => {
        const response = await request(app).patch(`/driver-api/v1/track-job-status`).set(apiHeader).send({ 'job_id': job_id, 'action': 'on-the-way' });
        expect(response.body.code).toBe(262);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /driver-api/v1/track-job-status when job is stop reached successfully', async () => {
        const response = await request(app).patch(`/driver-api/v1/track-job-status`).set(apiHeader).send({ 'job_id': job_id, 'action': 'stop' });
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");

    }, 15000);

    test('test endpoint /driver-api/v1/track-job-status when job is stop but image is required', async () => {
        const response = await request(app).patch(`/driver-api/v1/track-job-status`).set(apiHeader).send({ 'job_id': job_id, 'action': 'stop' });
        expect(response.body.code).toBe(216);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /driver-api/v1/track-job-status when job is stop resumed successfully', async () => {

        const imageBuffer = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));
        const response = await request(app).patch(`/driver-api/v1/track-job-status`).set(apiHeader).field({ 'job_id': job_id, 'action': 'stop' }).attach('image', imageBuffer, 'test_image.png');
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");
    }, 10000);

    test('test endpoint /driver-api/v1/track-job-status when job is stop reached successfully', async () => {
        const response = await request(app).patch(`/driver-api/v1/track-job-status`).set(apiHeader).send({ 'job_id': job_id, 'action': 'stop' });
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");

    }, 15000);

    test('test endpoint /driver-api/v1/track-job-status when job is stop but image is required', async () => {
        const response = await request(app).patch(`/driver-api/v1/track-job-status`).set(apiHeader).send({ 'job_id': job_id, 'action': 'stop' });
        expect(response.body.code).toBe(216);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /driver-api/v1/track-job-status when job is stop resumed successfully', async () => {

        const imageBuffer = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));
        const response = await request(app).patch(`/driver-api/v1/track-job-status`).set(apiHeader).field({ 'job_id': job_id, 'action': 'stop' }).attach('image', imageBuffer, 'test_image.png');
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");
    }, 15000);

    test('test endpoint /driver-api/v1/track-job-status when job is reached successfully', async () => {
        const response = await request(app).patch(`/driver-api/v1/track-job-status`).set(apiHeader).send({ 'job_id': job_id, 'action': 'reached' });
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");
    }, 15000);

    test('test endpoint /driver-api/v1/track-job-status when job is delivered but image is required', async () => {
        const response = await request(app).patch(`/driver-api/v1/track-job-status`).set(apiHeader).send({ 'job_id': job_id, 'action': 'delivered' });
        expect(response.body.code).toBe(216);
        expect(response.body).toHaveProperty("data");

    });

    /*****************************************************************************************/
    test('test endpoint /driver-api/v1/request-for-payout when any header missing or entered wrong', async () => {
        const response = await request(app).patch(`/driver-api/v1/request-for-payout/${job_id}`).set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /driver-api/v1/request-for-payout when job id is invalid', async () => {
        const response = await request(app).patch(`/driver-api/v1/request-for-payout/${job_id}a`).set(apiHeader);
        expect(response.body.code).toBe(187);
    });

    test('test endpoint /driver-api/v1/request-for-payout when job is not complete and requesting for payout', async () => {
        const response = await request(app).patch(`/driver-api/v1/request-for-payout/${job_id}`).set(apiHeader);
        expect(response.body.code).toBe(221);
    });

    test('test endpoint /driver-api/v1/request-for-payout when any header missing or entered wrong', async () => {
        const response = await request(app).patch(`/driver-api/v1/request-for-payout/${job_id}`).set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /driver-api/v1/track-job-status when job is delivered successfully', async () => {

        const imageBuffer = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));
        const response = await request(app).patch(`/driver-api/v1/track-job-status`).set(apiHeader).field({ 'job_id': job_id, 'action': 'delivered' }).attach('image', imageBuffer, 'test_image.png');
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");
    }, 20000);

    test('test endpoint /driver-api/v1/request-for-payout when job is complete and requesting for payout', async () => {
        const response = await request(app).patch(`/driver-api/v1/request-for-payout/${job_id}`).set(apiHeader);
        expect(response.body.code).toBe(200);
    });

    test('test endpoint /driver-api/v1/request-for-payout when job is complete and already requested for payout', async () => {
        const response = await request(app).patch(`/driver-api/v1/request-for-payout/${job_id}`).set(apiHeader);
        expect(response.body.code).toBe(188);
    });

});