// import app from "~/index";
// import request from 'supertest';
// import path from "path";
// import BaseModel from "~/models/BaseModel";
// import { LocalStorage } from "node-localstorage";

// const fs = require('fs'),
//     container = require('~/dependency'),
//     commonHelpers = container.resolve("commonHelpers");

// var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
//     apiHeader = JSON.parse(localStorage.getItem('apiHeader')),
//     normalUserDetail = JSON.parse(localStorage.getItem('userDetails')).normalUserDetail,
//     job_data = JSON.parse(localStorage.getItem('driverData')).job_data;

// describe('Customer Job api test cases', () => {

//     // Customer login for job creation
//     test('test endpoint /customer-api/v1/login when enter correct email and login successfully', async () => {
//         var data = { ...normalUserDetail }

//         let sendData = { signup_type: data.signup_type, email: data.email, password: data.password };

//         const response = await request(app).post('/customer-api/v1/login').set(apiHeader).send(sendData),
//             resBody = response.body;
//         expect(resBody.code).toBe(200);
//     });

//     // Test cases for get driver list API
//     test('test endpoint /customer-api/v1/driver-list when any header missing or entered wrong', async () => {
//         const response = await request(app).post('/customer-api/v1/driver-list').set({}); // set header send body data 
//         expect(response.body.code).toBe(100);
//     });

//     test('test endpoint /customer-api/v1/driver-list When mo field is passed and it is a validation error', async () => {
//         const response = await request(app).post(`/customer-api/v1/driver-list`).set(apiHeader).send({});
//         expect(response.body.code).toBe(105);
//     });

//     test('test endpoint /customer-api/v1/driver-list When so field is passed and it is a validation error', async () => {
//         const response = await request(app).post(`/customer-api/v1/driver-list`).set(apiHeader).send(job_data);
//         expect(response.body.code).toBe(105);
//     });

// });