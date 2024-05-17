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

describe('Admin auth test cases', () => {

    beforeAll(async () => {
        await BaseModel.truncateTable(tableConstants.C2C_USERS);
    });


    // Test cases for driver signup api 

    test('test endpoint /admin/login when any header missing or entered wrong', async () => {
        const response = await request(app).post('/admin/login').set({});
        console.log("response", response.body);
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
            console.log("resBody", resBody);
        expect(response.body.code).toBe(107);
    });
    
    test('test endpoint /admin/login when entered invalid login credentials', async () => {
        let data = { email: "admin@swiftvan.com", password: 'Admin@12345' };

        const response = await request(app).post('/admin/login').set(apiHeader).send(data),
            resBody = response.body;
            console.log("resBody", resBody);
        expect(response.body.code).toBe(111);
    });
    
    // test('test endpoint /admin/login when entered status is inactive', async () => {
    //     let data = { email: "admin@swiftvan.com", password: 'Admin@12345'};
    //     await BaseModel.updateObj({'is_active':0}, {email: "admin@swiftvan.com"}, tableConstants.C2C_ADMIN);
        
    //     const response = await request(app).post('/admin/login').set(apiHeader).send(data),
    //         resBody = response.body;
    //         console.log("resBody", resBody);
    //     expect(response.body.code).toBe(113);
    //     await BaseModel.updateObj({'is_active':1}, {email: "admin@swiftvan.com"}, tableConstants.C2C_ADMIN);

    // });

    test('test endpoint /admin/login when entered status is inactive', async () => {
        let data = { email: "admin@swiftvan.com", password: 'Admin@123'};

        const response = await request(app).post('/admin/login').set(apiHeader).send(data),
            resBody = response.body;
            console.log("resBody", resBody);
        expect(response.body.code).toBe(200);
    });
});