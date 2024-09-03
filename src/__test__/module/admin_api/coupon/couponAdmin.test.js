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
    passcode = "",
    coupon_id;

describe('Admin coupon test cases', () => {

    beforeAll(async () => {
        await BaseModel.truncateTable(tableConstants.C2C_USERS);
        await BaseModel.truncateTable(tableConstants.C2C_COUPONS);
    });

    // admin login
    test('test endpoint /admin/login when login successfully', async () => {
        let data = { email: "admin@city2city.com", password: 'Admin@1234' };

        const response = await request(app).post('/admin/login').set(apiHeader).send(data),
            resBody = response.body;
        expect(response.body.code).toBe(200);
        apiHeader['access-token'] = response.body.data.token;
        localStorage.setItem('apiHeader', JSON.stringify(apiHeader));
    });

    // add/edit coupon

    test('test endpoint /admin/add-coupon when any header missing or entered wrong', async () => {
        const response = await request(app).post('/admin/add-coupon').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/add-coupon when any keys are missing in from body ', async () => {
        const response = await request(app).post('/admin/add-coupon').set(apiHeader).send();
        
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /admin/add-coupon when successfully', async () => {
        let data = { ...addCouponData }
        const response = await request(app).post('/admin/add-coupon').set(apiHeader).send(data),
            resBody = response.body;
        expect(response.body.code).toBe(225);
    });

    test('test endpoint /admin/add-coupon when successfully', async () => {
        let data = { ...addCouponData };
        data.coupon_code = 'FLAT60'
        const response = await request(app).post('/admin/add-coupon').set(apiHeader).send(data),
            resBody = response.body;
        expect(response.body.code).toBe(225);
    });

    test('test endpoint /admin/add-coupon when coupon already exists', async () => {
        let data = { ...addCouponData }
        const response = await request(app).post('/admin/add-coupon').set(apiHeader).send(data),
            resBody = response.body;
        expect(response.body.code).toBe(194);
    });

    test('test endpoint /admin/add-coupon when coupon is being edited but entered coupon already exists', async () => {
        const fetchCoupon = await BaseModel.fetchAll(tableConstants.C2C_COUPONS);

        let data = { ...addCouponData };
        data.action = 2;
        data.coupon_id = await commonHelpers.encrypt(fetchCoupon[1].id);
        const response = await request(app).post('/admin/add-coupon').set(apiHeader).send(data);
        expect(response.body.code).toBe(194);
    });

    test('test endpoint /admin/add-coupon when coupon is being edited but given wrong coupon id', async () => {
        let data = { ...addCouponData };
        data.action = 2
        data.coupon_code = 'FLAT70';
        data.coupon_id = await commonHelpers.encrypt(2000)
        
        const response = await request(app).post('/admin/add-coupon').set(apiHeader).send(data);
        expect(response.body.code).toBe(193);
    });

    test('test endpoint /admin/add-coupon when coupon is edited successfully', async () => {
        const fetchCoupon = await BaseModel.fetchAll(tableConstants.C2C_COUPONS);
        let data = { ...addCouponData };
        data.action = 2
        data.coupon_id = await commonHelpers.encrypt(fetchCoupon[0].id)

        const response = await request(app).post('/admin/add-coupon').set(apiHeader).send(data);
        expect(response.body.code).toBe(226);
    });
    /*******************************************************************************/
    // coupon list

    test('test endpoint /admin/coupon-list when any header missing or entered wrong', async () => {
        const response = await request(app).get('/admin/coupon-list').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/coupon-list when coupon list displayed successfully', async () => {
        let data = { ...addCouponData }
        const response = await request(app).get('/admin/coupon-list').set(apiHeader).send(data),
            resBody = response.body;
        expect(response.body.code).toBe(200);
        coupon_id = resBody.data.fetchCouponList[0].id;
    });

    /*******************************************************************************/
    // Change coupon status

    test('test endpoint /admin/change-coupon-status when any header missing or entered wrong', async () => {
        const response = await request(app).patch('/admin/change-coupon-status').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/change-coupon-status when any keys are missing in from body ', async () => {
        const response = await request(app).patch('/admin/change-coupon-status').set(apiHeader).send();
        
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /admin/change-coupon-status when successfully', async () => {
        let data = { coupon_id: "123456" }
        const response = await request(app).patch('/admin/change-coupon-status').set(apiHeader).send(data),
            resBody = response.body;
        expect(response.body.code).toBe(193);
    });

    test('test endpoint /admin/change-coupon-status when successfully', async () => {
        let data = { 'coupon_id': coupon_id };

        const response = await request(app).patch('/admin/change-coupon-status').set(apiHeader).send(data),
            resBody = response.body;
        expect(response.body.code).toBe(227);
    });
    /*******************************************************************************/
    // Delete coupon

    test('test endpoint /admin/delete-coupon when any header missing or entered wrong', async () => {
        const response = await request(app).delete('/admin/delete-coupon').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/delete-coupon when any keys are missing in from body ', async () => {
        const response = await request(app).delete('/admin/delete-coupon').set(apiHeader).send();
        
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /admin/delete-coupon when successfully', async () => {
        let data = { coupon_id: "123456" }
        const response = await request(app).delete('/admin/delete-coupon').set(apiHeader).send(data),
            resBody = response.body;
        expect(response.body.code).toBe(193);
    });

    test('test endpoint /admin/delete-coupon when successfully', async () => {
        let data = { 'coupon_id': coupon_id };

        const response = await request(app).delete('/admin/delete-coupon').set(apiHeader).query(data),
            resBody = response.body;
        expect(response.body.code).toBe(200);
    });

});