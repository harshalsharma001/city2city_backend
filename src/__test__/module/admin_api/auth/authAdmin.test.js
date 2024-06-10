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
    passcode = ""

describe('Admin auth test cases', () => {
    beforeAll(async () => {
        await BaseModel.truncateTable(tableConstants.C2C_DRIVER_SERVICES);
        // await BaseModel.truncateTable(tableConstants.C2C_NOTIFICATIONS);
        await BaseModel.truncateTable(tableConstants.C2C_USERS);
        // await BaseModel.truncateTable(tableConstants.C2C_VEHICLE_INFOS);

    });

    // Test cases for admin login api 

    test('test endpoint /admin/login when any header missing or entered wrong', async () => {
        const response = await request(app).post('/admin/login').set({});
        expect(response.body.code).toBe(100);
    });


    test('test endpoint /admin/login when any keys are missing in from body ', async () => {
        const response = await request(app).post('/admin/login').set(apiHeader).send();
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /admin/login when entered invalid email format', async () => {
        let data = { email: 'username@gmail', password: 'Mindiii@123' };

        const response = await request(app).post('/admin/login').set(apiHeader).send(data),
            resBody = response.body;
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /admin/login when entered email not exists', async () => {
        let data = { email: "admins@swiftvan.com", password: 'Admin@123' };

        const response = await request(app).post('/admin/login').set(apiHeader).send(data),
            resBody = response.body;
        expect(response.body.code).toBe(107);
    });

    test('test endpoint /admin/login when entered invalid login credentials', async () => {
        let data = { email: "admin@city2city.com", password: 'Admin@12345' };

        const response = await request(app).post('/admin/login').set(apiHeader).send(data),
            resBody = response.body;
        expect(response.body.code).toBe(111);
    });

    // test('test endpoint /admin/login when entered status is inactive', async () => {
    //     let data = { email: "admin@city2city.com", password: 'Admin@12345'};
    //     await BaseModel.updateObj({'is_active':0}, {email: "admin@city2city.com"}, tableConstants.C2C_ADMIN);

    //     const response = await request(app).post('/admin/login').set(apiHeader).send(data),
    //         resBody = response.body;
    //     expect(response.body.code).toBe(113);
    //     await BaseModel.updateObj({'is_active':1}, {email: "admin@city2city.com"}, tableConstants.C2C_ADMIN);

    // });

    test('test endpoint /admin/login when login successfully', async () => {
        let data = { email: "admin@city2city.com", password: 'Admin@1234' };

        const response = await request(app).post('/admin/login').set(apiHeader).send(data),
            resBody = response.body;
        expect(response.body.code).toBe(200);
    });

    // Test cases for admin forgot password 

    test('test endpoint /admin/forgot-password when any header missing or entered wrong', async () => {
        const response = await request(app).post('/admin/forgot-password').set({});
        expect(response.body.code).toBe(100);
    });


    test('test endpoint /admin/forgot-password when any keys are missing in from body ', async () => {
        const response = await request(app).post('/admin/forgot-password').set(apiHeader).send();
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /admin/forgot-password when entered invalid email format', async () => {
        let data = { email: 'username@gmail', password: 'Mindiii@123' };

        const response = await request(app).post('/admin/forgot-password').set(apiHeader).send(data),
            resBody = response.body;
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /admin/forgot-password when entered email not exists', async () => {
        let data = { email: "admins@swiftvan.com" };

        const response = await request(app).post('/admin/forgot-password').set(apiHeader).send(data),
            resBody = response.body;
        expect(response.body.code).toBe(107);
    });

    test('test endpoint /admin/forgot-password when email code send successfully', async () => {
        let data = { email: "admin@city2city.com" };

        const response = await request(app).post('/admin/forgot-password').set(apiHeader).send(data);
        expect(response.body.code).toBe(200);

    }, 8000);

    // Test cases for admin reset password 

    test('test endpoint /admin/reset-password when any header missing or entered wrong', async () => {
        const response = await request(app).put('/admin/reset-password').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/reset-password when any keys are missing in from body ', async () => {
        const response = await request(app).put('/admin/reset-password').set(apiHeader).send();
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /admin/reset-password when entered invalid email format', async () => {
        let data = { email: 'username@gmail', password: 'Mindiii@123' };

        const response = await request(app).put('/admin/reset-password').set(apiHeader).send(data),
            resBody = response.body;
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /admin/reset-password when entered code does not match', async () => {
        let data = { email: "admin@city2city.com", password: "Admin@1234", cnf_password: "Admin@1234", code: 1234 };

        const response = await request(app).put('/admin/reset-password').set(apiHeader).send(data);
        expect(response.body.code).toBe(134);
    });

    test('test endpoint /admin/reset-password when password reset successfully', async () => {
        passcode = await BaseModel.fetchObjWithSingleRecord({ email: "admin@city2city.com" }, ['pass_code'], tableConstants.C2C_ADMIN);
        let data = { email: "admin@city2city.com", password: "Admin@1234", cnf_password: "Admin@1234", code: passcode.pass_code };

        const response = await request(app).put('/admin/reset-password').set(apiHeader).send(data);
        expect(response.body.code).toBe(200);

    });
});