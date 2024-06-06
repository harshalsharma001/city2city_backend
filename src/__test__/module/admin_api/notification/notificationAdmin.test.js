import app from "~/index";
import request from 'supertest';
import path from "path";
import { LocalStorage } from "node-localstorage";
// import commonHelpers from '~/helpers/commonHelpers';

const fs = require('fs'),
    container = require('~/dependency'),
    BaseModel = container.resolve("BaseModel"),
    commonHelpers = container.resolve("commonHelpers"),
    tableConstants = container.resolve("tableConstants"),
    commonConstants = container.resolve("commonConstants");


var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    apiHeader = JSON.parse(localStorage.getItem('apiHeader')),
    vehicleData = JSON.parse(localStorage.getItem('AdminData')).vehicleData,
    doc_id,
    driver_id;

describe('Admin notification test cases', () => {

    beforeAll(async () => {
        // await BaseModel.truncateTable(tableConstants.C2C_USERS);
        // await BaseModel.truncateTable(tableConstants.C2C_VEHICLE_INFOS);

    });

    test('test endpoint /admin/send-broadcast-notification when any header missing or entered wrong', async () => {
        const response = await request(app).post('/admin/send-broadcast-notification').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/send-broadcast-notification when any keys are missing in from body ', async () => {
        const response = await request(app).post('/admin/send-broadcast-notification').set(apiHeader).send();
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /admin/send-broadcast-notification when invalid vehicle is given', async () => {

        var data = { 
            title:"Test notification",
            description:"Test description",
            user_id:"",
            user_type:"customer"
         };

        const response = await request(app).post('/admin/send-broadcast-notification').set(apiHeader).send(data);
        console.log("response for notification", response.body);
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");

    });
    /*****************************************************************************************/
         test('test endpoint /admin/broadcast-user-list when any header missing or entered wrong', async () => {
            const response = await request(app).get('/admin/broadcast-user-list').set({});
            expect(response.body.code).toBe(100);
        });

        test('test endpoint /admin/broadcast-user-list when vehicle list displayed successfully', async () => {

            const response = await request(app).get('/admin/broadcast-user-list').set(apiHeader).query({ 'user_type': '','search':'','page_no':1 });
            
            expect(response.body.code).toBe(200);
        });
    /*****************************************************************************************/
    test('test endpoint /admin/notification-list when any header missing or entered wrong', async () => {
        const response = await request(app).get('/admin/notification-list').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/notification-list when vehicle list displayed successfully', async () => {

        const response = await request(app).get('/admin/notification-list').set(apiHeader).query({ 'page_no':1 });
        
        expect(response.body.code).toBe(200);
    });
    /*****************************************************************************************/
    test('test endpoint /admin/read-notification when any header missing or entered wrong', async () => {
        const response = await request(app).get('/admin/read-notification').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/read-notification when id is invalid', async () => {

        const response = await request(app).get('/admin/read-notification').set(apiHeader).query({ 'notification_id':"" });
        
        expect(response.body.code).toBe(244);
    });
    
    test('test endpoint /admin/read-notification when vehicle list displayed successfully', async () => {

        const response = await request(app).get('/admin/read-notification').set(apiHeader).query({ 'notification_id':"lejRej" });
        
        expect(response.body.code).toBe(200);
    });
    /*****************************************************************************************/

});