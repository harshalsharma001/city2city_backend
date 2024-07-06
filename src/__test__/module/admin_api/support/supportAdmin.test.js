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
    serviceChargeId,
    support_id,
    question_id;

describe('Admin support test cases', () => {

    beforeAll(async () => {
        // await BaseModel.truncateTable(tableConstants.C2C_VEHICLE_INFOS);
        // await BaseModel.truncateTable(tableConstants.C2C_MASTER_DATA);

    });

    /*******************************************************************************/
    test('test endpoint /admin/login when login successfully', async () => {
        let data = { email: "admin@city2city.com", password: 'Admin@1234' };

        const response = await request(app).post('/admin/login').set(apiHeader).send(data),
            resBody = response.body;
        expect(response.body.code).toBe(200);
        apiHeader['access-token'] = response.body.data.token;
        localStorage.setItem('apiHeader', JSON.stringify(apiHeader));
    });
    /*******************************************************************************/
    // Support category list test cases
    test('test endpoint /admin/support-category-list when any header missing or entered wrong', async () => {
        const response = await request(app).get('/admin/support-category-list').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/support-category-list when list data displayed successfully', async () => {

        const response = await request(app).get('/admin/support-category-list').set(apiHeader).query({ 'parent_id': '', 'is_level': true });

        // master_id = response.body.data.colours[0].id;
        expect(response.body.code).toBe(200);
    });

    /*******************************************************************************/
    // Support list test cases
    test('test endpoint /admin/support-list when any header missing or entered wrong', async () => {
        const response = await request(app).get('/admin/support-list').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/support-list when support data displayed successfully', async () => {

        const response = await request(app).get('/admin/support-list').set(apiHeader).query({ 'list_type': 'driver', 'page_no': 1 });

        console.log("response of support list", response.body);
        support_id = response.body.data.supportList[0].id
        expect(response.body.code).toBe(200);
    });


    /*******************************************************************************/

    test('test endpoint /admin/reply-support when any header missing or entered wrong', async () => {
        const response = await request(app).post('/admin/reply-support').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/reply-support when any keys are missing in from body ', async () => {
        const response = await request(app).post('/admin/reply-support').set(apiHeader).send();
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /admin/reply-support when invalid support id is given', async () => {

        var data = {
            reply: "Test reply",
            support_id: "654321"
        };

        const response = await request(app).post('/admin/reply-support').set(apiHeader).send(data);
        expect(response.body.code).toBe(246);

    });

    test('test endpoint /admin/reply-support when service charge updated successfully', async () => {

        var data = {
            reply: "Test reply",
            support_id: support_id
        };

        const response = await request(app).post('/admin/reply-support').set(apiHeader).send(data);
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");

    }, 7000);

    /*******************************************************************************/
    // Test cases for delete faq question

    test('test endpoint /admin/delete-support-data when any header missing or entered wrong', async () => {
        const response = await request(app).delete('/admin/delete-support-data').set({}); // set header send body data 
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/delete-support-data when any header missing or entered wrong', async () => {
        var header = { ...apiHeader };
        header['access-token'] = '';
        const response = await request(app).delete('/admin/delete-support-data').set(header); // set header send body data 
        expect(response.body.code).toBe(103);
    });

    test('test endpoint /admin/delete-support-data when question deleted successfully', async () => {
        var header = { ...apiHeader };

        const response = await request(app).delete('/admin/delete-support-data').set(header).query({ 'support_id': support_id }); // set header send body data 
        expect(response.body.code).toBe(200);
    });
});