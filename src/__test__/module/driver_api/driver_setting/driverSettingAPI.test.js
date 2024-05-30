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
    normalDriverDetail = JSON.parse(localStorage.getItem('userDetails')).normalDriverDetail,
    masterData = JSON.parse(localStorage.getItem('masterData'))

describe('Driver setting api test cases', () => {

    //    // Test cases for vehicle info list API
    //    test('test endpoint /driver-api/v1/vehicle-info-list when any header missing or entered wrong', async () => {
    //       const response = await request(app).get('/driver-api/v1/vehicle-info-list').set({}); // set header send body data 
    //       expect(response.body.code).toBe(100);
    //    });

    //    test('test endpoint /driver-api/v1/vehicle-info-list for test success response', async () => {
    //       const response = await request(app).get(`/driver-api/v1/vehicle-info-list`).set(apiHeader)
    //       expect(response.body.code).toBe(200);
    //       expect(response.body).toHaveProperty('data');
    //    });

    //    // Test cases for category list API
    //    test('test endpoint /driver-api/v1/category-list when any header missing or entered wrong', async () => {
    //       const response = await request(app).get('/driver-api/v1/category-list').set({}); // set header send body data 
    //       expect(response.body.code).toBe(100);
    //    });

    //    test('test endpoint /driver-api/v1/category-list for test success response', async () => {
    //       const response = await request(app).get(`/driver-api/v1/category-list`).set(apiHeader)
    //       expect(response.body.code).toBe(200);
    //       expect(response.body).toHaveProperty('data');
    //    });

    //    // Test cases for fetch tutorial API
    //    test('test endpoint /driver-api/v1/fetch-tutorial when any header missing or entered wrong', async () => {
    //       const response = await request(app).get('/driver-api/v1/fetch-tutorial').set({}); // set header send body data 
    //       expect(response.body.code).toBe(100);
    //    });

    //    test('test endpoint /driver-api/v1/fetch-tutorial for test success response', async () => {
    //       const response = await request(app).get(`/driver-api/v1/fetch-tutorial`).set(apiHeader)
    //       expect(response.body.code).toBe(200);
    //       expect(response.body).toHaveProperty('data');
    //    });

    //    // Test cases for setting options API
    //    test('test endpoint /driver-api/v1/setting-options when any header missing or entered wrong', async () => {
    //       const response = await request(app).get('/driver-api/v1/setting-options').set({}); // set header send body data 
    //       expect(response.body.code).toBe(100);
    //    });

    //    test('test endpoint /driver-api/v1/setting-options for test success response', async () => {
    //       const response = await request(app).get(`/driver-api/v1/setting-options`).set(apiHeader)
    //       expect(response.body.code).toBe(200);
    //       expect(response.body).toHaveProperty('data');
    //    });

    //    // Test cases for master data API
    //    test('test endpoint /driver-api/v1/master-data-list when any header missing or entered wrong', async () => {
    //       const response = await request(app).get('/driver-api/v1/master-data-list').set({});
    //       expect(response.body.code).toBe(100);
    //    });

    //    test('test endpoint /driver-api/v1/master-data-list for test success response', async () => {
    //       const data = { ...masterData };
    //       const response = await request(app).get(`/driver-api/v1/master-data-list`).set(apiHeader)
    //       expect(response.body.code).toBe(105);
    //       expect(response.body).toHaveProperty('data');
    //    });

    //    test('test endpoint /driver-api/v1/master-data-list for test success response', async () => {
    //       const data = { ...masterData };
    //       const response = await request(app).get(`/driver-api/v1/master-data-list?ref_key=${data.refKeys}`).set(apiHeader)
    //       expect(response.body.code).toBe(200);
    //       expect(response.body).toHaveProperty('data');
    //    });

    //    test('test endpoint /driver-api/v1/master-data-list for test success response for master data list', async () => {
    //       const data = { ...masterData };
    //       const response = await request(app).get(`/driver-api/v1/master-data-list?ref_key=${data.refKeys}`).set(apiHeader)
    //       expect(response.body.code).toBe(200);
    //       expect(response.body).toHaveProperty('data');
    //    });
    /*******************************************************************************************/
    test('test endpoint /driver-api/v1/login when enter correct email and login successfully', async () => {
        var data = { ...normalDriverDetail }
        let sendData = { signup_type: data.signup_type, email: data.email, password: data.password };

        const response = await request(app).post('/driver-api/v1/login').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(resBody.code).toBe(200);
        apiHeader['access-token'] = response.body.data.token;
        localStorage.setItem('apiHeader', JSON.stringify(apiHeader));
    });
    /*******************************************************************************************/
    // location test cases
    test('test endpoint /driver-api/v1/location when any header missing or entered wrong', async () => {
        const response = await request(app).post('/driver-api/v1/location').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /driver-api/v1/location when try without any field values', async () => {
        let sendData = {};
        const response = await request(app).post('/driver-api/v1/location').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(response.body.code).toBe(105);
    });


    test('test endpoint /driver-api/v1/location when location added successfully', async () => {
        var data = {
            location: 'Vijay Nagar',
            latitude: '22.7196',
            longitude: '75.8577'
        }
        const response = await request(app).post('/driver-api/v1/location').set(apiHeader).send(data),
            resBody = response.body;
        expect(resBody.code).toBe(200);
    });
    /*******************************************************************************************/
    // Document test cases
    test('test endpoint /driver-api/v1/document when document added successfully', async () => {
        var data = {
            document_type: 'driving_lincence',
            expiry_date: '2024-05-06'
        };

        const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));
        const response = await request(app).post('/driver-api/v1/document').set(apiHeader).field(data).attach('document_file', imageBuffer1, 'test_image.png');
            
        expect(response.body.code).toBe(200);
    }, 10000);

    test('test endpoint /driver-api/v1/document when any header missing or entered wrong', async () => {
        const response = await request(app).post('/driver-api/v1/document').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /driver-api/v1/document when try without any field values', async () => {
        let sendData = {};
        const response = await request(app).post('/driver-api/v1/document').set(apiHeader).send(sendData);
        expect(response.body.code).toBe(105);
    });


    test('test endpoint /driver-api/v1/document when image not given', async () => {
        var data = {
            document_type: 'driving_lincence',
            expiry_date: '2030-05-06'
        };

        const response = await request(app).post('/driver-api/v1/document').set(apiHeader).field(data);
        expect(response.body.code).toBe(171);
    });
    
    test('test endpoint /driver-api/v1/document when invalid extension', async () => {
        var data = {
            document_type: 'driving_lincence',
            expiry_date: '2024-05-06'
        };

        const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_video.mp4'));
        const response = await request(app).post('/driver-api/v1/document').set(apiHeader).field(data).attach('document_file', imageBuffer1, 'test_video.mp4');
            
        expect(response.body.code).toBe(173);
    });
    
    test('test endpoint /driver-api/v1/document when document type is invalid', async () => {
        var data = {
            document_type: 'driving_lincence_invalid',
            expiry_date: '2024-05-06'
        };

        const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));
        const response = await request(app).post('/driver-api/v1/document').set(apiHeader).field(data).attach('document_file', imageBuffer1, 'test_image.png');
            
        expect(response.body.code).toBe(174);
    });
    
    test('test endpoint /driver-api/v1/document when document updated successfully', async () => {
        var data = {
            document_type: 'driving_lincence',
            expiry_date: '2024-05-06'
        };

        const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));
        const response = await request(app).post('/driver-api/v1/document').set(apiHeader).field(data).attach('document_file', imageBuffer1, 'test_image.png');
            
        expect(response.body.code).toBe(200);
    }, 9000);
    /*******************************************************************************************/

});