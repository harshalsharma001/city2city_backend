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

describe('Customer auth test cases', () => {

    beforeAll(async () => {
        await BaseModel.truncateTable(tableConstants.C2C_USERS);
    });

    // Test cases for customer signup api 
    /* ************************************************************************************** */

    test('test endpoint /customer-api/v1/signup when any header missing or entered wrong', async () => {
        const response = await request(app).post('/customer-api/v1/signup').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /customer-api/v1/signup when any keys are missing in from body ', async () => {
        const response = await request(app).post('/customer-api/v1/signup').set(apiHeader).send();
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /customer-api/v1/signup when one keys is missing in from body ', async () => {
        var data = { ...normalUserDetail }
        delete data.email;

        const response = await request(app).post('/customer-api/v1/signup').set(apiHeader).send(data);
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /customer-api/v1/signup when entered invalid email format', async () => {
        let data = { email: 'username@gmail', password: 'Mindiii@123' };
        const response = await request(app).post('/customer-api/v1/login').set(apiHeader).send(data),
            resBody = response.body;
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /customer-api/v1/signup when customer signup successfully ', async () => {
        var data = { ...normalUserDetail }

        const response = await request(app).post('/customer-api/v1/signup').set(apiHeader).send(data);
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");
        apiHeader['access-token'] = response.body.data.token;
        localStorage.setItem('apiHeader', JSON.stringify(apiHeader));

    });

    test('test endpoint /customer-api/v1/signup when email is already ', async () => {
        var data = { ...normalUserDetail }

        const response = await request(app).post('/customer-api/v1/signup').set(apiHeader).send(data);
        expect(response.body.code).toBe(117);

    });

    test('test endpoint /customer-api/v1/signup when phone number is already ', async () => {
        var data = { ...normalUserDetail }
        data.email = `a${data.email}`
        const response = await request(app).post('/customer-api/v1/signup').set(apiHeader).send(data);
        expect(response.body.code).toBe(118);

    });

    test('test endpoint /customer-api/v1/signup when user signup as a guest user ', async () => {
        var data = { ...normalUserDetail }
        data.email = `a${data.email}`
        data.phone_num = `1${data.phone_num}`
        data.is_guest_user = '1'
        const response = await request(app).post('/customer-api/v1/signup').set(apiHeader).send(data);
        expect(response.body.code).toBe(200);

    });

    test('test endpoint /customer-api/v1/signup when social user signup successfully ', async () => {
        var data = { ...socialUserDetail }
        const response = await request(app).post('/customer-api/v1/signup').set(apiHeader).send(data);
        expect(response.body.code).toBe(200);

    });

    // Test cases for customer normal login API
    /* ************************************************************************************** */

    test('test endpoint /customer-api/v1/login when any header missing or entered wrong', async () => {
        const response = await request(app).post('/customer-api/v1/login').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /customer-api/v1/login when entered invalid email format', async () => {
        let sendData = { email: 'username@gmail', password: 'Mindiii@123' };
        const response = await request(app).post('/customer-api/v1/login').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /customer-api/v1/login when entered invalid email and user not found', async () => {
        let data = { signup_type: 'normal', email: 'username@gmail.com', password: 'Mindiii@1234' };
        const response = await request(app).post('/customer-api/v1/login').set(apiHeader).send(data),
            resBody = response.body;
        expect(response.body.code).toBe(107);
    });

    test('test endpoint /customer-api/v1/login when enter correct email but wrong password', async () => {
        var data = { ...normalUserDetail }
        let sendData = { signup_type: data.signup_type, email: data.email, password: 'Wrong@123' };

        const response = await request(app).post('/customer-api/v1/login').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(resBody.code).toBe(111);
    });

    test('test endpoint /customer-api/v1/login when enter correct email and login successfully', async () => {
        var data = { ...normalUserDetail }

        let sendData = { signup_type: data.signup_type, email: data.email, password: data.password };

        const response = await request(app).post('/customer-api/v1/login').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(resBody.code).toBe(200);
    });

    // Test cases for social login api 
    /* ************************************************************************************** */
    test('test endpoint /customer-api/v1/login when any header missing or entered wrong', async () => {
        const response = await request(app).post('/customer-api/v1/login').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /customer-api/v1/login when entered invalid email format', async () => {
        let sendData = { signup_type: 'normal', email: 'username@gmail', password: 'Mindiii@123' };
        const response = await request(app).post('/customer-api/v1/login').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /customer-api/v1/login when entered wrong social id', async () => {
        var data = { ...socialUserDetail }
        let sendData = { signup_type: data.signup_type, social_id: 'neha123' };
        const response = await request(app).post('/customer-api/v1/login').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(response.body.code).toBe(109);
    });

    test('test endpoint /customer-api/v1/login when social user login successfully', async () => {
        var data = { ...socialUserDetail }
        let sendData = { signup_type: data.signup_type, social_id: `${data.social_id}` };
        const response = await request(app).post('/customer-api/v1/login').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(response.body.code).toBe(200);
    });

    test('test endpoint /customer-api/v1/login when social user/ normal user is not active', async () => {

        await BaseModel.updateObj({ 'is_active': commonConstants.STATUS.NO }, { 'social_id': socialUserDetail.social_id }, tableConstants.C2C_USERS);

        let sendData = { social_id: socialUserDetail.social_id, signup_type: socialUserDetail.signup_type };
        const response = await request(app).post('/customer-api/v1/login').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(resBody.code).toBe(113);
        await BaseModel.updateObj({ 'is_active': commonConstants.STATUS.YES }, { 'social_id': socialUserDetail.social_id }, tableConstants.C2C_USERS)
    });

    // Test cases for forgot password API
    /* ************************************************************************************** */
    test('test endpoint /customer-api/v1/forgot-password when any header missing or entered wrong', async () => {
        const response = await request(app).patch('/customer-api/v1/forgot-password').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /customer-api/v1/forgot-password when entered invalid email format', async () => {
        let sendData = { email: 'username@gmail' };
        const response = await request(app).patch('/customer-api/v1/forgot-password').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /customer-api/v1/forgot-password when email is entered wrong or account doesnt exist', async () => {
        let sendData = { email: `asd${normalUserDetail.email}` };
        const response = await request(app).patch('/customer-api/v1/forgot-password').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(response.body.code).toBe(107);
    }, 10000);

    test('test endpoint /customer-api/v1/forgot-password when email sent successfully', async () => {
        let sendData = { email: `${normalUserDetail.email}` };
        const response = await request(app).patch('/customer-api/v1/forgot-password').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(response.body.code).toBe(200);
        passcode = response.body.data
    });

    // Test cases for update password API
    /* ************************************************************************************** */
    test('test endpoint /customer-api/v1/update-password when any header missing or entered wrong', async () => {
        const response = await request(app).patch('/customer-api/v1/update-password').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /customer-api/v1/update-password when entered invalid email format', async () => {
        let sendData = { email: 'username@gmail', 'code': passcode, 'password': normalUserDetail.password, 'cnf_password': normalUserDetail.cnf_password };
        const response = await request(app).patch('/customer-api/v1/update-password').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /customer-api/v1/update-password when password & confirm password is not same', async () => {
        let sendData = { email: normalUserDetail.d_email, 'code': passcode, 'password': normalUserDetail.password, 'cnf_password': `a${normalUserDetail.cnf_password}` };
        const response = await request(app).patch('/customer-api/v1/update-password').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /customer-api/v1/update-password when code does not match', async () => {
        let sendData = { email: normalUserDetail.email, 'code': '0000', 'password': normalUserDetail.password, 'cnf_password': normalUserDetail.cnf_password };
        const response = await request(app).patch('/customer-api/v1/update-password').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(response.body.code).toBe(134);
    });

    test('test endpoint /customer-api/v1/update-password when password changed successfully', async () => {
        let sendData = { email: normalUserDetail.email, 'code': passcode, 'password': normalUserDetail.password, 'cnf_password': normalUserDetail.cnf_password };
        const response = await request(app).patch('/customer-api/v1/update-password').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(response.body.code).toBe(200);
    });

    test('test endpoint /customer-api/v1/update-password when code already used', async () => {
        let sendData = { email: normalUserDetail.email, 'code': passcode, 'password': normalUserDetail.password, 'cnf_password': normalUserDetail.cnf_password };
        const response = await request(app).patch('/customer-api/v1/update-password').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(response.body.code).toBe(133);
    });

});