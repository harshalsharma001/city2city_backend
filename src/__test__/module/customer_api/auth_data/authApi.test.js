import app from "~/index";
import request from 'supertest';
import path from "path";
import BaseModel from "~/models/BaseModel";
import { LocalStorage } from "node-localstorage";
import tableConstants from "~/constants/tableConstants";

const fs = require('fs'),
    container = require('~/dependency'),
    commonHelpers = container.resolve("commonHelpers");

var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    apiHeader = JSON.parse(localStorage.getItem('apiHeader')),
    appUserDetail = JSON.parse(localStorage.getItem('customerUserDetail')),
    baseModelObj = new BaseModel();


describe('App auth test cases', () => {

    beforeAll(async () => {
        await baseModelObj.truncateTable(tableConstants.GL_USERS);
    });


    // Test cases for app/login API
    test('test endpoint /customer-api/v1/login when any header missing or entered wrong', async () => {
        const response = await request(app).post('/app/login').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /customer-api/v1/login when entered invalid email format', async () => {
        let sendData = { email: 'username@gmail', password: 'Mindiii@123' };
        const response = await request(app).post('/app/login').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /customer-api/v1/login when entered invalid email and user not founf', async () => {
        let sendData = { email: 'username@gmail.com', password: 'Mindiii@123' };
        const response = await request(app).post('/customer-api/v1/login').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(response.body.code).toBe(107);
    });

    test('test endpoint /customer-api/v1/login when enter correct email but wrong password', async () => {
        let sendData = { email: appUserDetail.d_email, password: 'Wrong@123' };

        const response = await request(app).post('/customer-api/v1/login').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(resBody.code).toBe(111);
    });

    test('test endpoint /customer-api/v1/login when enter correct email and login successfully', async () => {
        let sendData = { email: appUserDetail.d_email, password: appUserDetail.d_password };

        const response = await request(app).post('/customer-api/v1/login').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(resBody.code).toBe(200);
    });

});