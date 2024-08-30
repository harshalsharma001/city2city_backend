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
    job_id;

describe('Customer job test cases', () => {

    /*****************************************************************************************/
    // Customer login
    test('test endpoint /Customer-api/v1/login when enter correct email and login successfully', async () => {
        var data = { ...normalUserDetail }
        let sendData = { signup_type: data.signup_type, email: 'aneha@mailinator.com', password: data.password };

        const response = await request(app).post('/Customer-api/v1/login').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(resBody.code).toBe(200);
        apiHeader['access-token'] = response.body.data.token;
        localStorage.setItem('apiHeader', JSON.stringify(apiHeader));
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

    });

});