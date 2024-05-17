import app from "~/index";
import request from 'supertest';
import path from "path";
import { LocalStorage } from "node-localstorage";

const fs = require('fs'),
    container = require('~/dependency'),
    commonHelpers = container.resolve("commonHelpers"),
    BaseModel = container.resolve("BaseModel"),
    tableConstants = container.resolve("tableConstants"),
    commonConstants = container.resolve("commonConstants");


var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    apiHeader = JSON.parse(localStorage.getItem('apiHeader')),
    normalUserDetail = JSON.parse(localStorage.getItem('customerUserDetail')).normalUserDetail,
    socialUserDetail = JSON.parse(localStorage.getItem('customerUserDetail')).socialUserDetail,
    passcode = ""

describe('driver auth test cases', () => {

    // beforeAll(async () => {
    //     await BaseModel.truncateTable(tableConstants.C2C_USERS);
    // });


    // Test cases for driver signup api 

    test('test endpoint /driver-api/v1/signup when any header missing or entered wrong', async () => {
        const response = await request(app).post('/driver-api/v1/signup').set({});
        expect(response.body.code).toBe(100);
    });


    test('test endpoint /driver-api/v1/signup when any keys are missing in from body ', async () => {
        const response = await request(app).post('/driver-api/v1/signup').set(apiHeader).send();
        expect(response.body.code).toBe(105);
    });


    test('test endpoint /driver-api/v1/signup when one keys is missing in from body ', async () => {
        var data = { ...normalUserDetail }
        delete data.email;

        const response = await request(app).post('/driver-api/v1/signup').set(apiHeader).send(data);
        expect(response.body.code).toBe(105);
    });


    // test('test endpoint /driver-api/v1/signup when driver signup sucessfully ', async () => {
    //     var data = { ...normalUserDetail }

    //     console.log('dataCheck', data);

    //     const response = await request(app).post('/driver-api/v1/signup').set(apiHeader).send(data);
    //     console.log('checkResponse', response);
    //     expect(response.body.code).toBe(200);
    //     expect(response.body).toHaveProperty("data");
    //     apiHeader['access-token'] = response.body.data.token;
    //     localStorage.setItem('apiHeader', JSON.stringify(apiHeader));

    // });


    // test('test endpoint /driver-api/v1/signup when email is already ', async () => {
    //     var data = { ...normalUserDetail }

    //     const response = await request(app).post('/driver-api/v1/signup').set(apiHeader).send(data);
    //     expect(response.body.code).toBe(117);

    // });

    // test('test endpoint /driver-api/v1/signup when phone number is already ', async () => {
    //     var data = { ...normalUserDetail }
    //     data.email = `a${data.email}`
    //     const response = await request(app).post('/driver-api/v1/signup').set(apiHeader).send(data);
    //     expect(response.body.code).toBe(118);

    // });

    test('test endpoint /driver-api/v1/signup when entered invalid email format', async () => {
        let data = { email: 'username@gmail', password: 'Mindiii@123' };
        const response = await request(app).post('/driver-api/v1/login').set(apiHeader).send(data),
            resBody = response.body;
        expect(response.body.code).toBe(105);
    });


    // Test cases for driver normal login API
    test('test endpoint /driver-api/v1/login when any header missing or entered wrong', async () => {
        const response = await request(app).post('/driver-api/v1/login').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /driver-api/v1/login when entered invalid email format', async () => {
        let sendData = { email: 'username@gmail', password: 'Mindiii@123' };
        const response = await request(app).post('/driver-api/v1/login').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /driver-api/v1/login when entered invalid email and user not found', async () => {
        let data = { signup_type: 'normal', email: 'username@gmail.com', password: 'Mindiii@1234' };
        const response = await request(app).post('/driver-api/v1/login').set(apiHeader).send(data),
            resBody = response.body;
        expect(response.body.code).toBe(107);
    });

    // test('test endpoint /driver-api/v1/login when enter correct email but wrong password', async () => {
    //     var data = { ...normalUserDetail }
    //     let sendData = { signup_type: data.signup_type, email: data.email, password: 'Wrong@123' };

    //     const response = await request(app).post('/driver-api/v1/login').set(apiHeader).send(sendData),
    //         resBody = response.body;
    //     expect(resBody.code).toBe(111);
    // });



    // test('test endpoint /driver-api/v1/login when enter correct email and login successfully', async () => {
    //     var data = { ...normalUserDetail }

    //     console.log('checkLoginData', data);

    //     let sendData = { signup_type: data.signup_type, email: data.email, password: data.password };

    //     const response = await request(app).post('/driver-api/v1/login').set(apiHeader).send(sendData),
    //         resBody = response.body;
    //     expect(resBody.code).toBe(200);
    // });




    // test cases for social login api 

    test('test endpoint /driver-api/v1/login when any header missing or entered wrong', async () => {
        const response = await request(app).post('/driver-api/v1/login').set({});
        expect(response.body.code).toBe(100);
    });


    test('test endpoint /driver-api/v1/login when entered invalid email format', async () => {
        let sendData = { signup_type: 'normal', email: 'username@gmail', password: 'Mindiii@123' };
        const response = await request(app).post('/driver-api/v1/login').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /driver-api/v1/login when entered wrong social id', async () => {
        var data = { ...socialUserDetail }
        let sendData = { signup_type: data.signup_type, social_id: 'neha123' };
        const response = await request(app).post('/driver-api/v1/login').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(response.body.code).toBe(109);
    });



    // Test cases for forgot password API
    test('test endpoint /driver-api/v1/forgot-password when any header missing or entered wrong', async () => {
        const response = await request(app).patch('/driver-api/v1/forgot-password').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /driver-api/v1/forgot-password when entered invalid email format', async () => {
        let sendData = { email: 'username@gmail' };
        const response = await request(app).patch('/driver-api/v1/forgot-password').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /driver-api/v1/forgot-password when email is entered wrong or account doesnt exist', async () => {
        let sendData = { email: `a${normalUserDetail.email}` };
        const response = await request(app).patch('/driver-api/v1/forgot-password').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(response.body.code).toBe(107);
    }, 6000);

    // test('test endpoint /driver-api/v1/forgot-password when email exists ', async () => {
    //     let sendData = { email: `${normalUserDetail.email}` };
    //     console.log('emailcheck', sendData);
    //     const response = await request(app).patch('/driver-api/v1/forgot-password').set(apiHeader).send(sendData),
    //     resBody = response.body;
    //     expect(response.body.code).toBe(200);
    //     passcode = response.body.data
    // });


});