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
    normalUserDetail = JSON.parse(localStorage.getItem('userDetails')).normalUserDetail,
    job_id,
    driver_id;

describe('Customer job test cases', () => {

    /*****************************************************************************************/
    // Customer login
    test('test endpoint /customer-api/v1/login when enter correct email and login successfully', async () => {
        var data = { ...normalUserDetail }

        let sendData = { signup_type: data.signup_type, email: data.email, password: data.password };

        const response = await request(app).post('/customer-api/v1/login').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(resBody.code).toBe(200);
        apiHeader['access-token'] = response.body.data.token;
        localStorage.setItem('apiHeader', JSON.stringify(apiHeader));
    });

    /*****************************************************************************************/
    test('test endpoint  /customer-api/v1/coupon-list when any header missing or entered wrong', async () => {
        const response = await request(app).get(`/customer-api/v1/coupon-list`).set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint  /customer-api/v1/coupon-list when customer fetch drivers last location for job successfully', async () => {
        const response = await request(app).get(`/customer-api/v1/coupon-list`).set(apiHeader)
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");

    });

    /*****************************************************************************************/
    // Test cases for Customer job list API
    test('test endpoint /Customer-api/v1/job-list when any header missing or entered wrong', async () => {
        const response = await request(app).get('/Customer-api/v1/job-list'); // set header send body data 

        expect(response.body.code).toBe(100);
        // expect(response.body.code).toBe(100);
    });

    test('test endpoint /Customer-api/v1/job-list when any key is missing', async () => {
        const response = await request(app).get('/Customer-api/v1/job-list').set(apiHeader); // set header send body data 

        expect(response.body.code).toBe(105);
    });

    test('test endpoint /Customer-api/v1/job-list for pending list test success response', async () => {
        const response = await request(app).get(`/Customer-api/v1/job-list`).set(apiHeader).query({ 'type': 'pending' });

        job_id = response.body.data.jobList[0].id;
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty('data');
    });

    /*****************************************************************************************/
    test('test endpoint /Customer-api/v1/job-details when any header missing or entered wrong', async () => {
        const response = await request(app).get(`/Customer-api/v1/job-details/${job_id}`).set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /Customer-api/v1/job-details when job detail fetched successfully', async () => {
        const response = await request(app).get(`/Customer-api/v1/job-details/${job_id}`).set(apiHeader)
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");
        driver_id = response.body.data.driver_id;
    });

    /*****************************************************************************************/
    test('test endpoint /customer-api/v1/track-job when any header missing or entered wrong', async () => {
        const response = await request(app).get(`/customer-api/v1/track-job`).set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /customer-api/v1/track-job when job id is invalid', async () => {
        const response = await request(app).get(`/customer-api/v1/track-job`).set(apiHeader).query({ 'job_id': job_id + 'a' })
        expect(response.body.code).toBe(187);

    });

    test('test endpoint /customer-api/v1/track-job when job tracked successfully', async () => {
        const response = await request(app).get(`/customer-api/v1/track-job`).set(apiHeader).query({ 'job_id': job_id })
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");

    });

    /*****************************************************************************************/
    test('test endpoint  /customer-api/v1/driver-last-location when any header missing or entered wrong', async () => {
        const response = await request(app).get(`/customer-api/v1/driver-last-location`).set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint  /customer-api/v1/driver-last-location when job id is invalid', async () => {
        const response = await request(app).get(`/customer-api/v1/driver-last-location`).set(apiHeader).query({ 'driver_id': driver_id + 'a' })
        expect(response.body.code).toBe(150);

    });

    test('test endpoint  /customer-api/v1/driver-last-location when customer fetch drivers last location for job successfully', async () => {
        const response = await request(app).get(`/customer-api/v1/driver-last-location`).set(apiHeader).query({ 'driver_id': driver_id })
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");

    });

    /*****************************************************************************************/
    test('test endpoint /customer-api/v1/cancel-job when any header missing or entered wrong', async () => {
        const response = await request(app).patch(`/customer-api/v1/cancel-job/${job_id}`).set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /customer-api/v1/cancel-job when job id is invalid', async () => {
        const response = await request(app).patch(`/customer-api/v1/cancel-job/${job_id}a`).set(apiHeader)
        expect(response.body.code).toBe(187);

    });

    test('test endpoint /customer-api/v1/cancel-job when is cancelled by customer successfully', async () => {
        const response = await request(app).patch(`/customer-api/v1/cancel-job/${job_id}`).set(apiHeader)
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /Customer-api/v1/job-list for pending list test success response', async () => {
        const response = await request(app).get(`/Customer-api/v1/job-list`).set(apiHeader).query({ 'type': 'all' });

        job_id = response.body.data.jobList[0].id;
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty('data');
    });

    /*****************************************************************************************/
    test('test endpoint  /customer-api/v1/give-review-rating when any header missing or entered wrong', async () => {
        const response = await request(app).post(`/customer-api/v1/give-review-rating`).set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint  /customer-api/v1/give-review-rating when all field are required for rating', async () => {
        const response = await request(app).post(`/customer-api/v1/give-review-rating`).set(apiHeader).send({ 'job_id': job_id, 'rating': '4' })
        expect(response.body.code).toBe(105);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint  /customer-api/v1/give-review-rating when customer give review & rating for complete job successfully', async () => {
        const response = await request(app).post(`/customer-api/v1/give-review-rating`).set(apiHeader).send({ 'job_id': job_id, 'rating': '4', 'review': 'Good work' })
        expect(response.body.code).toBe(200);

    });

    test('test endpoint  /customer-api/v1/give-review-rating when customer already given review & rating for complete job', async () => {
        const response = await request(app).post(`/customer-api/v1/give-review-rating`).set(apiHeader).send({ 'job_id': job_id, 'rating': '4', 'review': 'Good work' })
        expect(response.body.code).toBe(217);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /Customer-api/v1/job-details when job detail fetched successfully', async () => {
        const response = await request(app).get(`/Customer-api/v1/job-details/${job_id}`).set(apiHeader)
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");

    });

});