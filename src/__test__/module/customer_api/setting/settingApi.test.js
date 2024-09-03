import app from "~/index";
import request from 'supertest';
import path from "path";
import BaseModel from "~/models/BaseModel";
import { LocalStorage } from "node-localstorage";

const fs = require('fs'),
    container = require('~/dependency'),
    commonHelpers = container.resolve("commonHelpers");

var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    apiHeader = JSON.parse(localStorage.getItem('apiHeader')),
    userDetails = JSON.parse(localStorage.getItem('userDetails')).normalUserDetail,
    socialUserDetail = JSON.parse(localStorage.getItem('userDetails')).socialUserDetail,
    support_category_id;

describe('Customer setting api test cases', () => {

    // Test cases for profile API
    test('test endpoint /customer-api/v1/profile when any header missing or entered wrong', async () => {
        const response = await request(app).get('/customer-api/v1/profile').set({}); // set header send body data 
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /customer-api/v1/profile when any header missing or entered wrong', async () => {
        var header = { ...apiHeader };
        header['access-token'] = '';
        const response = await request(app).get('/customer-api/v1/profile').set(header); // set header send body data 
        expect(response.body.code).toBe(103);
    });

    test('test endpoint /customer-api/v1/profile for test success response', async () => {
        const response = await request(app).get(`/customer-api/v1/profile`).set(apiHeader)
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty('data');
    });

    // Test cases for profile update API
    test('test endpoint /customer-api/v1/profile when any header missing or entered wrong', async () => {
        const response = await request(app).put('/customer-api/v1/profile').set({}); // set header send body data 
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /customer-api/v1/profile when any header missing or entered wrong', async () => {
        var header = { ...apiHeader };
        header['access-token'] = '';
        const response = await request(app).put('/customer-api/v1/profile').set(header); // set header send body data 
        expect(response.body.code).toBe(103);
    });

    test('test endpoint /customer-api/v1/profile when update profile with image', async () => {

        var data = { ...userDetails }
        const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'))

        const response = await request(app).put(`/customer-api/v1/profile`).set(apiHeader).field({ 'first_name': data.first_name, 'last_name': data.last_name, 'dial_code': data.dial_code, 'phone_number': data.phone_num, 'email': data.email, 'country_code': data.phone_country_code }).attach('profile_image', imageBuffer1, 'test_image.png')
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty('data');
    });

    // Test cases for change notifiaction status API
    test('test endpoint /customer-api/v1/change-notifiaction-status when any header missing or entered wrong', async () => {
        const response = await request(app).put('/customer-api/v1/change-notifiaction-status').set({}); // set header send body data 
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /customer-api/v1/change-notifiaction-status when any header missing or entered wrong', async () => {
        var header = { ...apiHeader };
        header['access-token'] = '';
        const response = await request(app).put('/customer-api/v1/change-notifiaction-status').set(header); // set header send body data 
        expect(response.body.code).toBe(103);
    });

    test('test endpoint /customer-api/v1/change-notifiaction-status when status is passed empty', async () => {
        const response = await request(app).put(`/customer-api/v1/change-notifiaction-status`).set(apiHeader).send();
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /customer-api/v1/change-notifiaction-status for test success response', async () => {
        const response = await request(app).put(`/customer-api/v1/change-notifiaction-status`).set(apiHeader).send({ 'status': '0' });
        expect(response.body.code).toBe(200);
    });

    // Test cases for change password API
    test('test endpoint /customer-api/v1/change-password when any header missing or entered wrong', async () => {
        const response = await request(app).put('/customer-api/v1/change-password').set({}); // set header send body data 
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /customer-api/v1/change-password when any header missing or entered wrong', async () => {
        var header = { ...apiHeader };
        header['access-token'] = '';
        const response = await request(app).put('/customer-api/v1/change-password').set(header); // set header send body data 
        expect(response.body.code).toBe(103);
    });

    test('test endpoint /customer-api/v1/change-password when body is passed empty', async () => {
        const response = await request(app).put(`/customer-api/v1/change-password`).set(apiHeader).send();
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /customer-api/v1/change-password for test success response', async () => {
        const response = await request(app).put(`/customer-api/v1/change-password`).set(apiHeader).send({ 'old_password': userDetails.password, 'new_password': userDetails.password, 'conf_password': userDetails.password });
        expect(response.body.code).toBe(200);
    });

    // Support category list
    test('test endpoint /customer-api/v1/support-category-list when any header missing or entered wrong', async () => {
        const response = await request(app).get('/customer-api/v1/support-category-list').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /customer-api/v1/support-category-list for test success response', async () => {

        const response = await request(app).get(`/customer-api/v1/support-category-list`).set(apiHeader).query({ 'parent_id': 'lejRej', is_level: 'false' });
        support_category_id = response.body.data[0].id
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty('data');
    });

    // Test cases for support API
    test('test endpoint /customer-api/v1/support when any header missing or entered wrong', async () => {
        const response = await request(app).post('/customer-api/v1/support').set({}); // set header send body data 
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /customer-api/v1/support when any header missing or entered wrong', async () => {
        var header = { ...apiHeader };
        header['access-token'] = '';
        const response = await request(app).post('/customer-api/v1/support').set(header); // set header send body data 
        expect(response.body.code).toBe(103);
    });

    test('test endpoint /customer-api/v1/support when body is passed empty', async () => {
        const response = await request(app).post(`/customer-api/v1/support`).set(apiHeader).send();
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /customer-api/v1/support when category id invalid/inactive', async () => {
        const response = await request(app).post(`/customer-api/v1/support`).set(apiHeader).send({ 'title': "Driver issue", 'description': "Driver is rude", "support_category_id":"123456" });
        expect(response.body.code).toBe(148);
    }, 7000);
    
    test('test endpoint /customer-api/v1/support for test success response', async () => {
        const response = await request(app).post(`/customer-api/v1/support`).set(apiHeader).send({ 'title': "Driver issue", 'description': "Driver is rude", "support_category_id":support_category_id });
        expect(response.body.code).toBe(200);
    }, 7000);

    // Test cases for location API
    test('test endpoint /customer-api/v1/location when any header missing or entered wrong', async () => {
        const response = await request(app).post('/customer-api/v1/location').set({}); // set header send body data 
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /customer-api/v1/location when any header missing or entered wrong', async () => {
        var header = { ...apiHeader };
        header['access-token'] = '';
        const response = await request(app).post('/customer-api/v1/location').set(header); // set header send body data 
        expect(response.body.code).toBe(103);
    });

    test('test endpoint /customer-api/v1/location when body is passed empty', async () => {
        const response = await request(app).post(`/customer-api/v1/location`).set(apiHeader).send();
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /customer-api/v1/location for test success response', async () => {
        const response = await request(app).post(`/customer-api/v1/location`).set(apiHeader).send({ 'location': "Pipliyahana,indore", 'latitude': "22.79844521", 'longitude': "75.25644521" });
        expect(response.body.code).toBe(200);
    });

    // Test cases for delete account API
    test('test endpoint /customer-api/v1/delete-account when any header missing or entered wrong', async () => {
        const response = await request(app).delete('/customer-api/v1/delete-account').set({}); // set header send body data 
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /customer-api/v1/delete-account when any header missing or entered wrong', async () => {
        var header = { ...apiHeader };
        header['access-token'] = '';
        const response = await request(app).delete('/customer-api/v1/delete-account').set(header); // set header send body data 
        expect(response.body.code).toBe(103);
    });

    test('test endpoint /customer-api/v1/delete-account for test success response', async () => {
        const response = await request(app).delete(`/customer-api/v1/delete-account`).set(apiHeader)
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty('data');
    });


    // Login new user as we have deleted old user
    test('test endpoint /customer-api/v1/login when login with social id', async () => {
        var data = { ...socialUserDetail }
        let sendData = { signup_type: data.signup_type, social_id: data.social_id };
        const response = await request(app).post('/customer-api/v1/login').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(response.body.code).toBe(200);
        apiHeader['access-token'] = response.body.data.token;
        localStorage.setItem('apiHeader', JSON.stringify(apiHeader));
    });

    // Test cases for logout account API
    test('test endpoint /customer-api/v1/logout-account when any header missing or entered wrong', async () => {
        const response = await request(app).put('/customer-api/v1/logout-account').set({}); // set header send body data 
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /customer-api/v1/logout-account when any header missing or entered wrong', async () => {
        var header = { ...apiHeader };
        header['access-token'] = '';
        const response = await request(app).put('/customer-api/v1/logout-account').set(header); // set header send body data 
        expect(response.body.code).toBe(103);
    });

    test('test endpoint /customer-api/v1/logout-account for test success response', async () => {
        const response = await request(app).put(`/customer-api/v1/logout-account`).set(apiHeader)
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty('data');
    });

});