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
    doc_id1,
    doc_id2,
    doc_id3,
    service_id1,
    driver_id;

describe('Admin driver test cases', () => {

    beforeAll(async () => {
        // await BaseModel.truncateTable(tableConstants.C2C_USERS);
        // await BaseModel.truncateTable(tableConstants.C2C_VEHICLE_INFOS);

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

    // Driver list

    test('test endpoint /admin/driver-list when any header missing or entered wrong', async () => {
        const response = await request(app).get('/admin/driver-list').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/driver-list when driver list displayed successfully', async () => {

        const response = await request(app).get('/admin/driver-list').set(apiHeader);

        driver_id = response.body.data.driverList[0].id;
        expect(response.body.code).toBe(200);
    });

    // Driver test cases

    test('test endpoint /admin/driver-details when any header missing or entered wrong', async () => {
        const response = await request(app).post('/admin/driver-details').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/driver-details when any keys are missing in from body ', async () => {
        const response = await request(app).post('/admin/driver-details').set(apiHeader).send();
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /admin/driver-details when invalid vehicle is given', async () => {

        var data = { ...vehicleData };
        // data.vehicle_id = '123456';

        data.driver_id = "vbmOeY";
        const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));

        const response = await request(app).post('/admin/driver-details').set(apiHeader).field(data).attach('vehicle_image', imageBuffer1, 'test_image.png');
        doc_id = response.body.data.driverData.user_doc[0].id
        doc_id1 = response.body.data.driverData.user_doc[1].id
        doc_id2 = response.body.data.driverData.user_doc[2].id
        doc_id3 = response.body.data.driverData.user_doc[3].id
        service_id1 = response.body.data.driverData.user_services[0].id
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");

    });
    /*****************************************************************************************/
    test('test endpoint /admin/change-driver-document-status when any header missing or entered wrong', async () => {
        const response = await request(app).patch('/admin/change-driver-document-status').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/change-driver-document-status when any keys are missing in from body ', async () => {
        const response = await request(app).patch('/admin/change-driver-document-status').set(apiHeader).send();

        expect(response.body.code).toBe(105);
    });

    test('test endpoint /admin/change-driver-document-status when invalid doc id', async () => {
        let data = {
            doc_id: "123456",
            status: 'approved'
        }
        const response = await request(app).patch('/admin/change-driver-document-status').set(apiHeader).send(data),
            resBody = response.body;
        expect(response.body.code).toBe(214);
    });

    test('test endpoint /admin/change-driver-document-status when successfully', async () => {
        let data = {
            doc_id: doc_id,
            status: 'approved'
        }
        const response = await request(app).patch('/admin/change-driver-document-status').set(apiHeader).send(data),
            resBody = response.body;
        expect(response.body.code).toBe(200);
    }, 7000);

    test('test endpoint /admin/change-driver-document-status when successfully', async () => {
        let data = {
            doc_id: doc_id1,
            status: 'approved'
        }
        const response = await request(app).patch('/admin/change-driver-document-status').set(apiHeader).send(data),
            resBody = response.body;
        expect(response.body.code).toBe(200);
    }, 7000);
    test('test endpoint /admin/change-driver-document-status when successfully', async () => {
        let data = {
            doc_id: doc_id2,
            status: 'approved'
        }
        const response = await request(app).patch('/admin/change-driver-document-status').set(apiHeader).send(data),
            resBody = response.body;
        expect(response.body.code).toBe(200);
    }, 7000);

    test('test endpoint /admin/change-driver-document-status when successfully', async () => {
        let data = {
            doc_id: doc_id3,
            status: 'approved'
        }
        const response = await request(app).patch('/admin/change-driver-document-status').set(apiHeader).send(data),
            resBody = response.body;
        expect(response.body.code).toBe(200);
    }, 7000);
    /*****************************************************************************************/
    test('test endpoint /admin/change-user-status when any header missing or entered wrong', async () => {
        const response = await request(app).patch('/admin/change-user-status').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/change-user-status when any keys are missing in from body ', async () => {
        const response = await request(app).patch('/admin/change-user-status').set(apiHeader).send();

        expect(response.body.code).toBe(105);
    });

    test('test endpoint /admin/change-user-status when invalid doc id', async () => {
        let data = {
            user_id: "123456"
        }
        const response = await request(app).patch('/admin/change-user-status').set(apiHeader).send(data);
        expect(response.body.code).toBe(107);
    });

    test('test endpoint /admin/change-user-status when successfully', async () => {
        let user_id = await BaseModel.fetchAll(tableConstants.C2C_USERS),
            id = await commonHelpers.encrypt(user_id[user_id.length - 1].id);

        let data = {
            user_id: id
        }

        const response = await request(app).patch('/admin/change-user-status').set(apiHeader).send(data),
            resBody = response.body;
        expect(response.body.code).toBe(200);
    }, 7000);

    test('test endpoint /admin/change-user-status when successfully again to activate', async () => {
        let user_id = await BaseModel.fetchAll(tableConstants.C2C_USERS),
            id = await commonHelpers.encrypt(user_id[user_id.length - 1].id);

        let data = {
            user_id: id
        }

        const response = await request(app).patch('/admin/change-user-status').set(apiHeader).send(data),
            resBody = response.body;
        expect(response.body.code).toBe(200);
    }, 7000);
    /*****************************************************************************************/
    test('test endpoint /admin/change-driver-service-status when any header missing or entered wrong', async () => {
        const response = await request(app).patch('/admin/change-driver-service-status').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/change-driver-service-status when any keys are missing in from body ', async () => {
        const response = await request(app).patch('/admin/change-driver-service-status').set(apiHeader).send();

        expect(response.body.code).toBe(105);
    });

    test('test endpoint /admin/change-driver-service-status when invalid service id', async () => {
        let data = {
            id: "123456",
            status: "approved"
        }
        const response = await request(app).patch('/admin/change-driver-service-status').set(apiHeader).send(data);
        expect(response.body.code).toBe(231);
    });

    test('test endpoint /admin/change-driver-service-status when successfully', async () => {

        let data = {
            id: service_id1,
            status: "approved"
        }

        const response = await request(app).patch('/admin/change-driver-service-status').set(apiHeader).send(data);

        expect(response.body.code).toBe(200);
    }, 7000);

    test('test endpoint /admin/change-driver-service-status when already approved', async () => {

        let data = {
            id: service_id1,
            status: "approved"
        }

        const response = await request(app).patch('/admin/change-driver-service-status').set(apiHeader).send(data);
        expect(response.body.code).toBe(233);
    }, 7000);
    /*****************************************************************************************/
    test('test endpoint /admin/change-driver-vehicle-status when any header missing or entered wrong', async () => {
        const response = await request(app).patch('/admin/change-driver-vehicle-status').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/change-driver-vehicle-status when any keys are missing in from body ', async () => {
        const response = await request(app).patch('/admin/change-driver-vehicle-status').set(apiHeader).send();

        expect(response.body.code).toBe(105);
    });

    test('test endpoint /admin/change-driver-vehicle-status when invalid vehicle id', async () => {
        let data = {
            id: "123456",
            status: "approved"
        }
        const response = await request(app).patch('/admin/change-driver-vehicle-status').set(apiHeader).send(data);
        expect(response.body.code).toBe(234);
    });

    test('test endpoint /admin/change-driver-vehicle-status when successfully', async () => {

        let data = {
            id: "lejRej",
            status: "approved"
        }

        const response = await request(app).patch('/admin/change-driver-vehicle-status').set(apiHeader).send(data);
        expect(response.body.code).toBe(200);
    }, 7000);
    /*****************************************************************************************/
    test('test endpoint /admin/driver-review-list when any header missing or entered wrong', async () => {
        const response = await request(app).get('/admin/driver-review-list').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/driver-review-list when vehicle list displayed successfully', async () => {

        const response = await request(app).get('/admin/driver-review-list').set(apiHeader).query({ 'ref_key': 'colours' });
        // master_id = response.body.data.vehicleList[0].id;
        expect(response.body.code).toBe(200);
    });
    /*****************************************************************************************/

});