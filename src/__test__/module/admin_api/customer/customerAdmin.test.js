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
    customerData = JSON.parse(localStorage.getItem('AdminData')).customerData,
    customer_id;

describe('Admin customer test cases', () => {

    beforeAll(async () => {
        // await BaseModel.truncateTable(tableConstants.C2C_USERS);
    });

    // admin login
    test('test endpoint /admin/login when login successfully', async () => {
        let data = { email: "admin@swiftvan.com", password: 'Admin@1234' };

        const response = await request(app).post('/admin/login').set(apiHeader).send(data),
            resBody = response.body;
        expect(response.body.code).toBe(200);
        apiHeader['access-token'] = response.body.data.token;
        localStorage.setItem('apiHeader', JSON.stringify(apiHeader));
    });

    // Test cases for category list API
    test('test endpoint /admin/customer-list when any header missing or entered wrong', async () => {
        const response = await request(app).get('/admin/customer-list').set({}); // set header send body data 
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/customer-list for test success response', async () => {
        const response = await request(app).get(`/admin/customer-list`).set(apiHeader);
        customer_id = response.body.data.customerList[0].id;
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty('data');
    });


    /************************************************************************************************/

    test('test endpoint /admin/customer-details when any header missing or entered wrong', async () => {
        const response = await request(app).post('/admin/customer-details').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/customer-details when any keys are missing in from body ', async () => {
        const response = await request(app).post('/admin/customer-details').set(apiHeader).send();
        console.log("response.body", response.body);
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /admin/customer-details when category added successfully', async () => {

        var data = { ...customerData };
        data.customer_id = customer_id;

        const response = await request(app).post('/admin/customer-details').set(apiHeader).send(data);
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");

    });

});