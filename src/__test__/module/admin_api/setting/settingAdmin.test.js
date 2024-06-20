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
    rating_id,
    question_id;

describe('Admin setting test cases', () => {

    beforeAll(async () => {
        await BaseModel.truncateTable(tableConstants.C2C_FAQ);
        // await BaseModel.truncateTable(tableConstants.C2C_VEHICLE_INFOS);
        // await BaseModel.truncateTable(tableConstants.C2C_MASTER_DATA);

    });

    /*******************************************************************************/
    // dashboard test cases
    test('test endpoint /admin/dashboard-data when any header missing or entered wrong', async () => {
        const response = await request(app).get('/admin/dashboard-data').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/dashboard-data when dashboard data displayed successfully', async () => {

        const response = await request(app).get('/admin/dashboard-data').set(apiHeader);

        // master_id = response.body.data.colours[0].id;
        expect(response.body.code).toBe(200);
    });


    /*******************************************************************************/
    // dashboard test cases
    test('test endpoint /admin/setting-options when any header missing or entered wrong', async () => {
        const response = await request(app).get('/admin/setting-options').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/setting-options when type page but page name is not given', async () => {

        const response = await request(app).get('/admin/setting-options').set(apiHeader).query({ 'type': 'page' });

        expect(response.body.code).toBe(252);
    });

    test('test endpoint /admin/setting-options when setting displayed successfully', async () => {

        const response = await request(app).get('/admin/setting-options').set(apiHeader).query({ 'type': 'lift_time' });

        // master_id = response.body.data.colours[0].id;
        expect(response.body.code).toBe(200);
    });
    /*******************************************************************************/
    // dashboard test cases
    test('test endpoint /admin/service-charge-data when any header missing or entered wrong', async () => {
        const response = await request(app).get('/admin/service-charge-data').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/service-charge-data when dashboard data displayed successfully', async () => {

        const response = await request(app).get('/admin/service-charge-data').set(apiHeader);
        serviceChargeId = response.body.data[0].id;
        expect(response.body.code).toBe(200);
    });


    /*******************************************************************************/
    // dashboard test cases
    test('test endpoint /admin/rating-list when any header missing or entered wrong', async () => {
        const response = await request(app).get('/admin/rating-list').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/rating-list when rating list displayed successfully', async () => {

        const response = await request(app).get('/admin/rating-list').set(apiHeader);

        rating_id = response.body.data[0].id;
        expect(response.body.code).toBe(200);
    });
    /*******************************************************************************/

    test('test endpoint /admin/update-service-charge-data when any header missing or entered wrong', async () => {
        const response = await request(app).patch('/admin/update-service-charge-data').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/update-service-charge-data when any keys are missing in from body ', async () => {
        const response = await request(app).patch('/admin/update-service-charge-data').set(apiHeader).send();
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /admin/update-service-charge-data when parent id is wrong', async () => {

        var data = {
            id: "mbk5ez",
            status: "1",
            flat_value: 44,
            percent_value: 10
        };

        const response = await request(app).patch('/admin/update-service-charge-data').set(apiHeader).send(data);
        expect(response.body.code).toBe(107);

    });

    test('test endpoint /admin/update-service-charge-data when service charge updated successfully', async () => {

        var data = {
            id: serviceChargeId,
            status: "1",
            flat_value: 44,
            percent_value: 10
        };

        const response = await request(app).patch('/admin/update-service-charge-data').set(apiHeader).send(data);
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");

    });
    /************************************************************************************/
    test('test endpoint /admin/update-setting-option when any header missing or entered wrong', async () => {
        const response = await request(app).patch('/admin/update-setting-option').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/update-setting-option when any keys are missing in from body ', async () => {
        const response = await request(app).patch('/admin/update-setting-option').set(apiHeader).send();
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /admin/update-setting-option when invalid option name is given', async () => {

        var data = {
            option_name: "privacy_poli",
            option_value: "34hb",
            option_type: "page"
        };

        const response = await request(app).patch('/admin/update-setting-option').set(apiHeader).send(data);
        expect(response.body.code).toBe(196);

    });

    test('test endpoint /admin/update-setting-option when service charge updated successfully', async () => {

        var data = {
            option_name: "privacy_policy",
            option_value: "34hb",
            option_type: "page"
        };

        const response = await request(app).patch('/admin/update-setting-option').set(apiHeader).send(data);
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");

    });
    /************************************************************************************/
    test('test endpoint /admin/update-rating when any header missing or entered wrong', async () => {
        const response = await request(app).post('/admin/update-rating').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/update-rating when any keys are missing in from body ', async () => {
        const response = await request(app).post('/admin/update-rating').set(apiHeader).send();
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /admin/update-rating when invalid rating id is given', async () => {

        var data = {
            review_title: "Dummy title",
            review_desc: "Dummy rating description",
            rating: "4",
            rating_id: "468809"
        };

        const response = await request(app).post('/admin/update-rating').set(apiHeader).send(data);
        expect(response.body.code).toBe(195);

    });

    test('test endpoint /admin/update-rating when service charge updated successfully', async () => {

        var data = {
            review_title: "Dummy title",
            review_desc: "Dummy rating description",
            rating: "4",
            rating_id: rating_id
        };

        const response = await request(app).post('/admin/update-rating').set(apiHeader).send(data);
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");

    });
    /************************************************************************************/
    test('test endpoint /admin/add-question when any header missing or entered wrong', async () => {
        const response = await request(app).put('/admin/add-question').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/add-question when any keys are missing in from body ', async () => {
        const response = await request(app).put('/admin/add-question').set(apiHeader).send();
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /admin/add-question when question added successfully', async () => {

        var data = {
            question: "How was journy.",
            answer: "It was good."
        };

        const response = await request(app).put('/admin/add-question').set(apiHeader).send(data);
        expect(response.body.code).toBe(200);

    });

    test('test endpoint /admin/add-question when question already exists', async () => {

        var data = {
            question: "How was journy.",
            answer: "It was good."
        };

        const response = await request(app).put('/admin/add-question').set(apiHeader).send(data);
        expect(response.body.code).toBe(256);

    });
    /************************************************************************************/
    // Get faq test cases
    test('test endpoint /admin/faq-list when any header missing or entered wrong', async () => {
        const response = await request(app).get('/admin/faq-list').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/faq-list when faq list displayed successfully', async () => {

        const response = await request(app).get('/admin/faq-list').set(apiHeader);

        question_id = response.body.data[0].id;
        console.log("question_id", question_id);
        expect(response.body.code).toBe(200);
    });
    /*******************************************************************************/
    // Test cases for delete faq question

    test('test endpoint /admin/delete-question when any header missing or entered wrong', async () => {
        const response = await request(app).delete('/admin/delete-question').set({}); // set header send body data 
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/delete-question when any header missing or entered wrong', async () => {
        var header = { ...apiHeader };
        header['access-token'] = '';
        const response = await request(app).delete('/admin/delete-question').set(header); // set header send body data 
        expect(response.body.code).toBe(103);
    });

    test('test endpoint /admin/delete-question when question deleted successfully', async () => {
        var header = { ...apiHeader };

        const response = await request(app).delete('/admin/delete-question').set(header).query({ 'question_id': question_id }); // set header send body data 
        expect(response.body.code).toBe(200);
    });
});