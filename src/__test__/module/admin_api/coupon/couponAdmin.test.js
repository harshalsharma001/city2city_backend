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
    addCouponData = JSON.parse(localStorage.getItem('AdminData')).addCouponData,
    socialUserDetail = JSON.parse(localStorage.getItem('customerUserDetail')).socialUserDetail,
    passcode = ""

describe('Admin coupon test cases', () => {

    beforeAll(async () => {
        await BaseModel.truncateTable(tableConstants.C2C_USERS);
    });

    // admin login
    test('test endpoint /admin/login when login successfully', async () => {
        let data = { email: "admin@swiftvan.com", password: 'Admin@1234'};

        const response = await request(app).post('/admin/login').set(apiHeader).send(data),
            resBody = response.body;
        expect(response.body.code).toBe(200);
        apiHeader['access-token'] = response.body.data.token;
      localStorage.setItem('apiHeader', JSON.stringify(apiHeader));
    });

    // Test cases for admin login api 

    test('test endpoint /admin/add-coupon when any header missing or entered wrong', async () => {
        const response = await request(app).post('/admin/add-coupon').set({});
        expect(response.body.code).toBe(100);
    });


    test('test endpoint /admin/add-coupon when any keys are missing in from body ', async () => {
        const response = await request(app).post('/admin/add-coupon').set(apiHeader).send();
        console.log("response.body", response.body);
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /admin/add-coupon when entered invalid coupon id', async () => {
        addCouponData.coupon_id == "123456"
        let data = addCouponData

        const response = await request(app).post('/admin/add-coupon').set(apiHeader).send(data),
            resBody = response.body;
            console.log("response body jkh>>>", response.body);
        expect(response.body.code).toBe(193);
    });
    
    // test('test endpoint /admin/add-coupon when entered email not exists', async () => {
    //     let data = { email: "admins@swiftvan.com", password: 'Admin@123' };

    //     const response = await request(app).post('/admin/add-coupon').set(apiHeader).send(data),
    //         resBody = response.body;
    //     expect(response.body.code).toBe(107);
    // });
    
    // test('test endpoint /admin/add-coupon when entered invalid /add-coupon credentials', async () => {
    //     let data = { email: "admin@swiftvan.com", password: 'Admin@12345' };

    //     const response = await request(app).post('/admin/add-coupon').set(apiHeader).send(data),
    //         resBody = response.body;
    //     expect(response.body.code).toBe(111);
    // });
    
    // // test('test endpoint /admin/add-coupon when entered status is inactive', async () => {
    // //     let data = { email: "admin@swiftvan.com", password: 'Admin@12345'};
    // //     await BaseModel.updateObj({'is_active':0}, {email: "admin@swiftvan.com"}, tableConstants.C2C_ADMIN);
        
    // //     const response = await request(app).post('/admin/add-coupon').set(apiHeader).send(data),
    // //         resBody = response.body;
    // //         console.log("resBody", resBody);
    // //     expect(response.body.code).toBe(113);
    // //     await BaseModel.updateObj({'is_active':1}, {email: "admin@swiftvan.com"}, tableConstants.C2C_ADMIN);

    // // });

    // test('test endpoint /admin/add-coupon when entered status is inactive', async () => {
    //     let data = { email: "admin@swiftvan.com", password: 'Admin@123'};

    //     const response = await request(app).post('/admin/add-coupon').set(apiHeader).send(data),
    //         resBody = response.body;
    //     expect(response.body.code).toBe(200);
    // });

});