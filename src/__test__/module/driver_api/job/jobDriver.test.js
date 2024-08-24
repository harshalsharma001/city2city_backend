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
    //Driver login
    // test('test endpoint /driver-api/v1/login when enter correct email and login successfully', async () => {
    //     var data = { ...normalDriverDetail }
    //     let sendData = { signup_type: data.signup_type, email: data.email, password: data.password };

    //     const response = await request(app).post('/driver-api/v1/login').set(apiHeader).send(sendData),
    //         resBody = response.body;
    //     expect(resBody.code).toBe(200);
    //     apiHeader['access-token'] = response.body.data.token;
    //     localStorage.setItem('apiHeader', JSON.stringify(apiHeader));
    // });

    /*****************************************************************************************/
    // Test cases for Driver job list API
    test('test endpoint /driver-api/v1/job-list when any header missing or entered wrong', async () => {
        const response = await request(app).get('/driver-api/v1/job-list'); // set header send body data 

        expect(response.body.code).toBe(100);
        // expect(response.body.code).toBe(100);
    });

    // test('test endpoint /driver-api/v1/job-list for test success response', async () => {
    //     const response = await request(app).get(`/driver-api/v1/job-list`).set(apiHeader);

    //     job_id = response.body.data.jobList[0].id;
    //     expect(response.body.code).toBe(200);
    //     expect(response.body).toHaveProperty('data');
    // });


});