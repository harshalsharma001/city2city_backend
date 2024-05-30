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
    vehicle_id,
    driver_id;

describe('Admin driver test cases', () => {

    beforeAll(async () => {
        // await BaseModel.truncateTable(tableConstants.C2C_USERS);
        // await BaseModel.truncateTable(tableConstants.C2C_VEHICLE_INFOS);

    });

    // admin login
    test('test endpoint /admin/login when login successfully', async () => {
        let data = { email: "admin@swiftvan.com", password: 'Admin@1234' };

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
        console.log("response.body.data of driver", response.body.data.driverList[0].id);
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

        data.driver_id = "abcdefg";
        const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));

        const response = await request(app).post('/admin/driver-details').set(apiHeader).field(data).attach('vehicle_image', imageBuffer1, 'test_image.png');
console.log("response value of body", response.body);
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

    // test('test endpoint /admin/change-driver-document-status when successfully', async () => {
    //     let data = {
    //         doc_id: '',
    //         status: ''
    //     }
    //     const response = await request(app).patch('/admin/change-driver-document-status').set(apiHeader).send(data),
    //         resBody = response.body;
    //     expect(response.body.code).toBe(212);
    // });

    // test('test endpoint /admin/change-driver-document-status when successfully', async () => {
    //     let data = {
    //         doc_id: '',
    //         status: ''
    //     }

    //     const response = await request(app).patch('/admin/change-driver-document-status').set(apiHeader).send(data),
    //         resBody = response.body;
    //     expect(response.body.code).toBe(213);
    // });

    // test('test endpoint /admin/change-driver-document-status when successfully', async () => {
    //     let data = {
    //         doc_id: '',
    //         status: ''
    //     }

    //     const response = await request(app).patch('/admin/change-driver-document-status').set(apiHeader).send(data),
    //         resBody = response.body;
    //     expect(response.body.code).toBe(214);
    // });
    /*****************************************************************************************/
    // test('test endpoint /admin/driver-details when invalid image extension is given', async () => {

    //     var data = { ...vehicleData };
    //     data.vehicle_id = vehicle_id;

    //     const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_video.mp4'));
    //     const response = await request(app).post('/admin/driver-details').set(apiHeader).field(data).attach('vehicle_image', imageBuffer1, 'test_video.mp4');

    //     expect(response.body.code).toBe(130);
    //     expect(response.body).toHaveProperty("data");

    // });

    // test('test endpoint /admin/driver-details when updated successfully', async () => {

    //     var data = { ...vehicleData };
    //     data.vehicle_id = vehicle_id;

    //     const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));

    //     const response = await request(app).post('/admin/driver-details').set(apiHeader).field(data).attach('vehicle_image', imageBuffer1, 'test_image.png');

    //     expect(response.body.code).toBe(200);
    //     expect(response.body).toHaveProperty("data");

    // });

    // test('test endpoint /admin/driver-details when vehicle name already exists', async () => {

    //     var data = { ...vehicleData };

    //     const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));

    //     const response = await request(app).post('/admin/driver-details').set(apiHeader).field(data).attach('vehicle_image', imageBuffer1, 'test_image.png');
    //     expect(response.body.code).toBe(178);
    //     expect(response.body).toHaveProperty("data");

    // });

    //     // Test cases for delete vehicle
    //     test('test endpoint /admin/vehicle-type/:vehicle_id when any header missing or entered wrong', async () => {
    //         const response = await request(app).delete('/admin/vehicle-type/:vehicle_id').set({}); // set header send body data 
    //         expect(response.body.code).toBe(100);
    //     });

    //     test('test endpoint /admin/vehicle-type/:vehicle_id when any header missing or entered wrong', async () => {
    //         var header = { ...apiHeader };
    //         header['access-token'] = '';
    //         const response = await request(app).delete('/admin/vehicle-type/:vehicle_id').set(header); // set header send body data 
    //         expect(response.body.code).toBe(103);
    //     });

    //     test('test endpoint /admin/vehicle-type/:vehicle_id when vehicle can not delete', async () => {
    //         const response = await request(app).delete(`/admin/vehicle-type/${vehicle_id}`).set(apiHeader);

    //         expect(response.body.code).toBe(180);
    //         expect(response.body).toHaveProperty('data');
    //     });

    //     // test('test endpoint /admin/vehicle-type/:vehicle_id when delete vehicle', async () => {
    //     //     const response = await request(app).delete(`/admin/vehicle-type/${vehicle_id}`).set(apiHeader);

    //     //     expect(response.body.code).toBe(200);
    //     //     expect(response.body).toHaveProperty('data');
    //     // });
    //     /********************************************************************************************/

    //     // Test cases for change vehicle status API
    //     test('test endpoint /admin/vehicle-type/:vehicle_id/changeStatus when any header missing or entered wrong', async () => {
    //         const response = await request(app).put('/admin/vehicle-type/:vehicle_id/changeStatus').set({}); // set header send body data 
    //         expect(response.body.code).toBe(100);
    //     });

    //     test('test endpoint /admin/vehicle-type/:vehicle_id/changeStatus when any header missing or entered wrong', async () => {
    //         var header = { ...apiHeader };
    //         header['access-token'] = '';
    //         const response = await request(app).put('/admin/vehicle-type/:vehicle_id/changeStatus').set(header); // set header send body data 
    //         expect(response.body.code).toBe(103);
    //     });

    //     test('test endpoint /admin/vehicle-type/:vehicle_id/changeStatus when status is passed empty', async () => {
    //         const response = await request(app).put(`/admin/vehicle-type/:vehicle_id/changeStatus`).set(apiHeader).send();
    //         expect(response.body.code).toBe(105);
    //     });

    //     test('test endpoint /admin/vehicle-type/:vehicle_id/changeStatus for test success response', async () => {
    //         const response = await request(app).put(`/admin/vehicle-type/${vehicle_id}/changeStatus`).set(apiHeader).send({ 'status': '0' });
    //         console.log(response.body);
    //         expect(response.body.code).toBe(200);
    //     });

    //     /********************************************************************************************/
    //     test('test endpoint /admin/save-master-data when any header missing or entered wrong', async () => {
    //         const response = await request(app).post('/admin/save-master-data').set({});
    //         expect(response.body.code).toBe(100);
    //     });

    //     test('test endpoint /admin/save-master-data when any keys are missing in from body ', async () => {
    //         const response = await request(app).post('/admin/save-master-data').set(apiHeader).send();
    //         expect(response.body.code).toBe(105);
    //     });

    //     test('test endpoint admin/save-master-data when API is success', async () => {

    //         let data2 = {
    //             keyName: "colours",
    //             name: "Green",
    //             value_code: "F##1213",
    //             time: 10
    //         };
    //         console.log("data2", data2);
    //         const response = await request(app).post('admin/save-master-data').set(apiHeader).send(data2)
    //         console.log("why response is undefined", response.body);
    //         expect(response.body.code).toBe(200);

    //     });

    //     // test('test endpoint /admin/save-master-data when invalid key name is given', async () => {

    //     //     let data = { ...metaData };
    //     //     data.keyName = "abcd"

    //     //     console.log("data check 182", data);
    //     //     const response = await request(app).post('/admin/save-master-data').set(apiHeader).send(data)

    //     //     console.log("response.body check 182", response.body);
    //     //     expect(response.body.code).toBe(182);
    //     //     // expect(response.body).toHaveProperty("data");

    //     // });

    //     test('test endpoint /admin/save-master-data when key name is property_types time is not given', async () => {

    //         let data1 = { ...metaData };
    //         console.log("check before change", data1);
    //         data1.keyName = "property_types"
    //         delete data1.time;
    //         const response = await request(app).post('/admin/save-master-data').set(apiHeader).send(data1)

    //         expect(response.body.code).toBe(211);
    //         expect(response.body).toHaveProperty("data");

    //     });

    //     // test('test endpoint /admin/save-master-data when API is success', async () => {

    //     //     let data2 = { ...metaData };
    //     //     console.log("data2data2",data2);
    //     //     data2.time = 10
    //     //     data2.name = "blue"
    //     //     console.log("data2", data2);
    //     //     const response = await request(app).post('/admin/save-master-data').set(apiHeader).send(data2)

    //     //     expect(response.body.code).toBe(200);
    //     //     expect(response.body).toHaveProperty("data");

    //     // });
    //     /*****************************************************************************************/

    //     // test('test endpoint /admin/save-master-data when key name already exists', async () => {

    //     //     var data = { ...metaData };
    //     //     data.keyName = "property_types"
    //     //     data.time = 10
    //     //     const response = await request(app).post('/admin/save-master-data').set(apiHeader).send(data)

    //     //     expect(response.body.code).toBe(183);
    //     //     expect(response.body).toHaveProperty("data");

    //     // });

    //     /*******************************************************************************/
    //     test('test endpoint /admin/master-data-list when any header missing or entered wrong', async () => {
    //         const response = await request(app).get('/admin/master-data-list').set({});
    //         expect(response.body.code).toBe(100);
    //     });

    //     test('test endpoint /admin/master-data-list when vehicle list displayed successfully', async () => {

    //         const response = await request(app).get('/admin/master-data-list').set(apiHeader).query({ 'ref_key': 'colours' });
    //         // master_id = response.body.data.vehicleList[0].id;
    //         expect(response.body.code).toBe(200);
    //     });

    //     test('test endpoint /admin/save-master-data when ', async () => {

    //         var data = { ...metaData };
    //         data.master_id = master_id;
    //         const response = await request(app).post('/admin/save-master-data').set(apiHeader).send(data)

    //         expect(response.body.code).toBe(200);
    //         expect(response.body).toHaveProperty("data");

    //     });
    //     /*******************************************************************************/

});