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
    master_id;
let metaData = JSON.parse(localStorage.getItem('AdminData')).metaData;

describe('Admin master test cases', () => {

    beforeAll(async () => {
         // await BaseModel.truncateTable(tableConstants.C2C_USERS);
         await BaseModel.truncateTable(tableConstants.C2C_VEHICLE_INFOS);
         // await BaseModel.truncateTable(tableConstants.C2C_MASTER_DATA);
         await BaseModel.deleteObj({ "data_ref_key": "colours", 'value_name': "Green" }, tableConstants.C2C_MASTER_DATA);
        var abcd = await BaseModel.deleteObj({ "data_ref_key": "property_types", "value_name": "blue" }, tableConstants.C2C_MASTER_DATA);
        console.log("abcd", abcd);
         await BaseModel.deleteObj({ "data_ref_key": "property_types", "value_name": "Orange" }, tableConstants.C2C_MASTER_DATA);

    });


    test('test endpoint /admin/vehicle-type when success', async () => {

        var data = { ...vehicleData };

        const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));

        const response = await request(app).post('/admin/vehicle-type').set(apiHeader).field(data).attach('vehicle_image', imageBuffer1, 'test_image.png');

        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");

    });

    // vehicle list

    test('test endpoint /admin/vehicle-type when any header missing or entered wrong', async () => {
        const response = await request(app).get('/admin/vehicle-type').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/vehicle-type when vehicle list displayed successfully', async () => {

        const response = await request(app).get('/admin/vehicle-type').set(apiHeader);
        vehicle_id = response.body.data.vehicleList[0].id;
        expect(response.body.code).toBe(200);
    });

    // add vehicle type test cases

    test('test endpoint /admin/vehicle-type when any header missing or entered wrong', async () => {
        const response = await request(app).post('/admin/vehicle-type').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/vehicle-type when any keys are missing in from body ', async () => {
        const response = await request(app).post('/admin/vehicle-type').set(apiHeader).send();
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /admin/vehicle-type when invalid vehicle is given', async () => {

        var data = { ...vehicleData };
        data.vehicle_id = '123456';
        const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));

        const response = await request(app).post('/admin/vehicle-type').set(apiHeader).field(data).attach('vehicle_image', imageBuffer1, 'test_image.png');

        expect(response.body.code).toBe(131);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /admin/vehicle-type when vehicle image not given', async () => {

        var data = { ...vehicleData };
        const response = await request(app).post('/admin/vehicle-type').set(apiHeader).field(data);

        expect(response.body.code).toBe(124);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /admin/vehicle-type when invalid image extension is given', async () => {

        var data = { ...vehicleData };
        data.vehicle_id = vehicle_id;

        const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_video.mp4'));
        const response = await request(app).post('/admin/vehicle-type').set(apiHeader).field(data).attach('vehicle_image', imageBuffer1, 'test_video.mp4');

        expect(response.body.code).toBe(130);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /admin/vehicle-type when success', async () => {

        var data = { ...vehicleData };
        // data.vehicle_id = vehicle_id;
        data.vehicle_name = "bus";

        const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));

        const response = await request(app).post('/admin/vehicle-type').set(apiHeader).field(data).attach('vehicle_image', imageBuffer1, 'test_image.png');

        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /admin/vehicle-type when vehicle name already exists', async () => {

        var data = { ...vehicleData };

        const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));

        const response = await request(app).post('/admin/vehicle-type').set(apiHeader).field(data).attach('vehicle_image', imageBuffer1, 'test_image.png');
        expect(response.body.code).toBe(178);
        expect(response.body).toHaveProperty("data");

    });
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

    // test('test endpoint /admin/vehicle-type/:vehicle_id when vehicle can not delete', async () => {
    //     const response = await request(app).delete(`/admin/vehicle-type/${vehicle_id}`).set(apiHeader);

    //     expect(response.body.code).toBe(180);
    //     expect(response.body).toHaveProperty('data');
    // });

    // test('test endpoint /admin/vehicle-type/:vehicle_id when delete vehicle', async () => {
    //     const response = await request(app).delete(`/admin/vehicle-type/${vehicle_id}`).set(apiHeader);

    //     expect(response.body.code).toBe(200);
    //     expect(response.body).toHaveProperty('data');
    // });
    /********************************************************************************************/

    // Test cases for change vehicle status API
    test('test endpoint /admin/vehicle-type/:vehicle_id/changeStatus when any header missing or entered wrong', async () => {
        const response = await request(app).put('/admin/vehicle-type/:vehicle_id/changeStatus').set({}); // set header send body data 
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/vehicle-type/:vehicle_id/changeStatus when any header missing or entered wrong', async () => {
        var header = { ...apiHeader };
        header['access-token'] = '';
        const response = await request(app).put('/admin/vehicle-type/:vehicle_id/changeStatus').set(header); // set header send body data 
        expect(response.body.code).toBe(103);
    });

    test('test endpoint /admin/vehicle-type/:vehicle_id/changeStatus when status is passed empty', async () => {
        const response = await request(app).put(`/admin/vehicle-type/:vehicle_id/changeStatus`).set(apiHeader).send();
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /admin/vehicle-type/:vehicle_id/changeStatus for test success response', async () => {
        const response = await request(app).put(`/admin/vehicle-type/${vehicle_id}/changeStatus`).set(apiHeader).send({ 'status': '0' });

        expect(response.body.code).toBe(200);
    });

    /********************************************************************************************/
    test('test endpoint /admin/save-master-data when any header missing or entered wrong', async () => {
        const response = await request(app).post('/admin/save-master-data').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/save-master-data when any keys are missing in from body ', async () => {
        const response = await request(app).post('/admin/save-master-data').set(apiHeader).send();
        expect(response.body.code).toBe(105);
    });

    test('test endpoint admin/save-master-data when API is success', async () => {

        let data2 = {
            master_id: "",
            keyName: "colours",
            name: "Green",
            value_code: "F##1213",
            time: "10"
        };

        const response = await request(app).post('/admin/save-master-data').set(apiHeader).send(data2)

        expect(response.body.code).toBe(200);

    });

    test('test endpoint /admin/save-master-data when invalid key name is given', async () => {

        let data3 = {
            master_id: "",
            keyName: "abcd",
            name: "Green",
            value_code: "F##1213",
            time: "10"
        };

        const response = await request(app).post('/admin/save-master-data').set(apiHeader).send(data3);
        expect(response.body.code).toBe(182);

    });

    test('test endpoint /admin/save-master-data when key name is property_types time is not given', async () => {

        let data4 = {
            master_id: "",
            keyName: "property_types",
            name: "Green",
            value_code: "F##1213"
        };
        const response = await request(app).post('/admin/save-master-data').set(apiHeader).send(data4)

        expect(response.body.code).toBe(211);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /admin/save-master-data when API is success', async () => {

        let data5 = {
            master_id: "",
            keyName: "property_types",
            name: "blue",
            value_code: "F##1213",
            time: "10"
        };


        const response = await request(app).post('/admin/save-master-data').set(apiHeader).send(data5)

        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");

    });
    /*****************************************************************************************/

    test('test endpoint /admin/save-master-data when key name already exists', async () => {

        let data6 = {
            master_id: "",
            keyName: "property_types",
            name: "blue",
            value_code: "F##1213",
            time: "10"
        };
        const response = await request(app).post('/admin/save-master-data').set(apiHeader).send(data6)

        expect(response.body.code).toBe(183);
        expect(response.body).toHaveProperty("data");

    });

    /*******************************************************************************/
    test('test endpoint /admin/master-data-list when any header missing or entered wrong', async () => {
        const response = await request(app).get('/admin/master-data-list').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/master-data-list when vehicle list displayed successfully', async () => {

        const response = await request(app).get('/admin/master-data-list').set(apiHeader).query({ 'ref_key': 'colours' });
        master_id = response.body.data.colours[0].id;
        expect(response.body.code).toBe(200);
    });

    test('test endpoint /admin/save-master-data when update', async () => {

        let data7 = {
            master_id: master_id,
            keyName: "property_types",
            name: "Orange",
            value_code: "F##1213",
            time: "20"
        };

        const response = await request(app).post('/admin/save-master-data').set(apiHeader).send(data7);

        expect(response.body.code).toBe(200);

    });
    /*******************************************************************************/
    // Test cases for change vehicle status API
    test('test endpoint /admin/master-data/:master_id/changeStatus when any header missing or entered wrong', async () => {
        const response = await request(app).put('/admin/master-data/:master_id/changeStatus').set({}); // set header send body data 
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/master-data/:master_id/changeStatus when any header missing or entered wrong', async () => {
        var header = { ...apiHeader };
        header['access-token'] = '';
        const response = await request(app).put('/admin/master-data/:master_id/changeStatus').set(header); // set header send body data 
        expect(response.body.code).toBe(103);
    });

    test('test endpoint /admin/master-data/:master_id/changeStatus when status is passed empty', async () => {
        const response = await request(app).put(`/admin/master-data/:master_id/changeStatus`).set(apiHeader).send();
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /admin/master-data/:master_id/changeStatus for test success response', async () => {
        const response = await request(app).put(`/admin/master-data/${master_id}/changeStatus`).set(apiHeader).send({ 'status': '0' });
        expect(response.body.code).toBe(200);
    });

    test('test endpoint /admin/master-data/:master_id/changeStatus for test success response', async () => {
        const response = await request(app).put(`/admin/master-data/${master_id}/changeStatus`).set(apiHeader).send({ 'status': '1' });
        expect(response.body.code).toBe(200);
    });
    /*******************************************************************************/
    // Test cases for delete master data
    test('test endpoint /admin/master-data/:master_id when any header missing or entered wrong', async () => {
        const response = await request(app).delete('/admin/master-data/:master_id').set({}); // set header send body data 
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/master-data/:master_id when any header missing or entered wrong', async () => {
        var header = { ...apiHeader };
        header['access-token'] = '';
        const response = await request(app).delete('/admin/master-data/:master_id').set(header); // set header send body data 
        expect(response.body.code).toBe(103);
    });

    // test('test endpoint /admin/master-data/:master_id when delete vehicle', async () => {
    //     const response = await request(app).delete(`/admin/master-data/${master_id}`).set(apiHeader);

    //     expect(response.body.code).toBe(185);
    //     expect(response.body).toHaveProperty('data');
    // });

    /*******************************************************************************/

});