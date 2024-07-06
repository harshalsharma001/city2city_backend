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
    vehicleData = JSON.parse(localStorage.getItem('AdminData')).vehicleData,
    enquiry_id;
let metaData = JSON.parse(localStorage.getItem('AdminData')).metaData;

describe('Admin b2b enquiry test cases', () => {

    beforeAll(async () => {
        // await BaseModel.truncateTable(tableConstants.C2C_USERS);
    });


    /********************************************************************************************/
    test('test endpoint /admin/b2bEnquiry-list when any header missing or entered wrong', async () => {
        const response = await request(app).get('/admin/b2bEnquiry-list').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/b2bEnquiry-list when vehicle list displayed successfully', async () => {

        const response = await request(app).get('/admin/b2bEnquiry-list').set(apiHeader).query({ 'ref_key': 'colours' });
        console.log("enquiry_idenquiry_idenquiry_id", response.body);
        enquiry_id = response.body.data.b2bEnquiryList[0].id;
        expect(response.body.code).toBe(200);
    });
    /********************************************************************************************/
    test('test endpoint /admin/reply-enquiry when any header missing or entered wrong', async () => {
        const response = await request(app).post('/admin/reply-enquiry').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/reply-enquiry when any keys are missing in from body ', async () => {
        const response = await request(app).post('/admin/reply-enquiry').set(apiHeader).send();
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /admin/reply-enquiry when invalid support id is given', async () => {

        var data = {
            reply: "Test reply",
            enquiry_id: "654321"
        };

        const response = await request(app).post('/admin/reply-enquiry').set(apiHeader).send(data);
        expect(response.body.code).toBe(222);

    });

    // test('test endpoint /admin/reply-enquiry when service charge updated successfully', async () => {

    //     var data = {
    //         reply: "Test reply",
    //         enquiry_id: enquiry_id
    //     };

    //     const response = await request(app).post('/admin/reply-enquiry').set(apiHeader).send(data);
    //     expect(response.body.code).toBe(200);
    //     expect(response.body).toHaveProperty("data");

    // }, 7000);
    /********************************************************************************************/
    // Test cases for delete vehicle
    test('test endpoint /admin/vehicle-type/:vehicle_id when any header missing or entered wrong', async () => {
        const response = await request(app).delete('/admin/vehicle-type/:vehicle_id').set({}); // set header send body data 
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/vehicle-type/:vehicle_id when any header missing or entered wrong', async () => {
        var header = { ...apiHeader };
        header['access-token'] = '';
        const response = await request(app).delete('/admin/vehicle-type/:vehicle_id').set(header); // set header send body data 
        expect(response.body.code).toBe(103);
    });

    // test('test endpoint /admin/vehicle-type/:vehicle_id when delete vehicle', async () => {
    //     const response = await request(app).delete(`/admin/vehicle-type/${vehicle_id}`).set(apiHeader);

    //     expect(response.body.code).toBe(200);
    //     expect(response.body).toHaveProperty('data');
    // });
    /********************************************************************************************/

});