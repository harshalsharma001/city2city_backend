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

describe('Admin job test cases', () => {

    beforeAll(async () => {
        // await BaseModel.truncateTable(tableConstants.C2C_USERS);
        // await BaseModel.truncateTable(tableConstants.C2C_VEHICLE_INFOS);

    });
    // admin login
    // test('test endpoint /admin/login when login successfully', async () => {
    //     let data = { email: "admin@city2city.com", password: 'Admin@1234' };

    //     const response = await request(app).post('/admin/login').set(apiHeader).send(data),
    //         resBody = response.body;
    //     expect(response.body.code).toBe(200);
    //     apiHeader['access-token'] = response.body.data.token;
    //     localStorage.setItem('apiHeader', JSON.stringify(apiHeader));
    // });

    // Driver test cases

    test('test endpoint /admin/driver-quotation-list when any header missing or entered wrong', async () => {
        const response = await request(app).post('/admin/driver-quotation-list').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/driver-quotation-list when any keys are missing in from body ', async () => {
        const response = await request(app).post('/admin/driver-quotation-list').set(apiHeader).send();
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /admin/driver-quotation-list when list fetched successfully', async () => {
        const category_type_id = await BaseModel.fetchFirstObj({ 'parent_id': 0, 'is_active': 1 }, tableConstants.C2C_CATEGORIES),
            vehicle_type_id = await BaseModel.fetchFirstObj({ 'is_active': 1 }, tableConstants.C2C_VEHICLE_INFOS),
            // source_floor_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'floors' }, tableConstants.C2C_MASTER_DATA),
            source_property_type_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'property_types' }, tableConstants.C2C_MASTER_DATA),
            helper_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'helpers' }, tableConstants.C2C_MASTER_DATA);
console.log("vehicle_type_id", vehicle_type_id);
        var data = {
            'category_type_id': await commonHelpers.encrypt(category_type_id.id),
            'source_location': 'pipliyahana indore',
            'source_latitude': '22.7196',
            'source_longitude': '75.8577',
            // 'source_floor_id': await commonHelpers.encrypt(source_floor_id.id),
            'is_source_lift': 'true',
            'destination_location': 'ujjain',
            'destination_latitude': '22.7196',
            'destination_longitude': '75.8577',
            // 'destination_floor_id': await commonHelpers.encrypt(source_floor_id.id),
            'is_destination_lift': 'true',
            'add_stop': '[{"location": "vijay nagar indore","latitude": "22.7196","longitide": "22.7196"},{"location": "dewas bypass","latitude": "22.7196","longitide": "22.7196"}]',
            'category_json': '[{"is_custom_item": "0","category_id": "oeEPKd","item_id": "rb29Pa","item_name": "sofa","quantity": "1","width": null,"height": null,"depth": null,"unit_id":null,"estimated_weight": null,"estimated_weight_unit_id": null},{"is_custom_item": "1","category_id": null,"item_id": null,"item_name": "lamp","quantity": "3","width": "10","height": "20","depth": "10","unit_id": "PdRqbG","estimated_weight": "30","estimated_weight_unit_id": "ZdPwbK"}]',
            'vehicle_type_id': await commonHelpers.encrypt(vehicle_type_id.id),
            'helper_id': await commonHelpers.encrypt(helper_id.id),
            'availability_date': '2024-03-28',
            'availability_time': '11:30:00',
            'estimated_time': '180',
            'is_packing': 'true',
            'total_distance': '60',
            'source_property_type_id': await commonHelpers.encrypt(source_property_type_id.id),
            'destination_property_type_id': await commonHelpers.encrypt(source_property_type_id.id),
            'page_no': 1,
            'coupon_code': ''
        };

        const response = await request(app).post('/admin/driver-quotation-list').set(apiHeader).send(data);

        console.log("job response", response.body);
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");

    });
    /*****************************************************************************************/

});