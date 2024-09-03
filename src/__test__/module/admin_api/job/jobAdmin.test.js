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
    job_id,
    driver_id,
    new_driver_id,
    remove_driver_id;

describe('Admin job test cases', () => {

    beforeAll(async () => {
        await BaseModel.truncateTable(tableConstants.C2C_JOB_ITEMS);
        await BaseModel.truncateTable(tableConstants.C2C_JOBS);
        await BaseModel.truncateTable(tableConstants.C2C_JOB_ASSIGNMENTS);
        await BaseModel.truncateTable(tableConstants.C2C_JOB_TRACKS);
        await BaseModel.truncateTable(tableConstants.C2C_REVIEWS_RATINGS);
        // await BaseModel.truncateTable(tableConstants.C2C_VEHICLE_INFOS);

    });

    // Driver test cases

    test('test endpoint /admin/driver-quotation-list when any header missing or entered wrong', async () => {
        const response = await request(app).post('/admin/driver-quotation-list').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/driver-quotation-list when any keys are missing in from body ', async () => {
        const response = await request(app).post('/admin/driver-quotation-list').set(apiHeader).send();
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /admin/driver-quotation-list when avaibility date can not less than current date', async () => {
        const category_type_id = await BaseModel.fetchFirstObj({ 'parent_id': 0, 'is_active': 1 }, tableConstants.C2C_CATEGORIES),
            vehicle_type_id = await BaseModel.fetchFirstObj({ 'is_active': 1 }, tableConstants.C2C_VEHICLE_INFOS),
            // source_floor_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'floors' }, tableConstants.C2C_MASTER_DATA),
            source_property_type_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'property_types' }, tableConstants.C2C_MASTER_DATA),
            helper_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'helpers' }, tableConstants.C2C_MASTER_DATA);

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
            'availability_time': '08:30:00',
            'estimated_time': '180',
            'is_packing': 'true',
            'total_distance': '60',
            'source_property_type_id': await commonHelpers.encrypt(source_property_type_id.id),
            'destination_property_type_id': await commonHelpers.encrypt(source_property_type_id.id),
            'page_no': 1,
            'coupon_code': ''
        };

        const response = await request(app).post('/admin/driver-quotation-list').set(apiHeader).send(data);
        expect(response.body.code).toBe(192);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /admin/driver-quotation-list when category id not found', async () => {
        const vehicle_type_id = await BaseModel.fetchFirstObj({ 'is_active': 1 }, tableConstants.C2C_VEHICLE_INFOS),
            // source_floor_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'floors' }, tableConstants.C2C_MASTER_DATA),
            source_property_type_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'property_types' }, tableConstants.C2C_MASTER_DATA),
            helper_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'helpers' }, tableConstants.C2C_MASTER_DATA);

        var data = {
            'category_type_id': "123456",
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
            'availability_date': '2025-08-09',
            'availability_time': '08:30:00',
            'estimated_time': '180',
            'is_packing': 'true',
            'total_distance': '60',
            'source_property_type_id': await commonHelpers.encrypt(source_property_type_id.id),
            'destination_property_type_id': await commonHelpers.encrypt(source_property_type_id.id),
            'page_no': 1,
            'coupon_code': ''
        };

        const response = await request(app).post('/admin/driver-quotation-list').set(apiHeader).send(data);
        expect(response.body.code).toBe(148);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /admin/driver-quotation-list when vehicle type id not found', async () => {
        const category_type_id = await BaseModel.fetchFirstObj({ 'parent_id': 0, 'is_active': 1 }, tableConstants.C2C_CATEGORIES),
            vehicle_type_id = await BaseModel.fetchFirstObj({ 'is_active': 1 }, tableConstants.C2C_VEHICLE_INFOS),
            // source_floor_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'floors' }, tableConstants.C2C_MASTER_DATA),
            source_property_type_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'property_types' }, tableConstants.C2C_MASTER_DATA),
            helper_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'helpers' }, tableConstants.C2C_MASTER_DATA);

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
            'vehicle_type_id': "123456",
            'helper_id': await commonHelpers.encrypt(helper_id.id),
            'availability_date': '2025-08-09',
            'availability_time': '08:30:00',
            'estimated_time': '180',
            'is_packing': 'true',
            'total_distance': '60',
            'source_property_type_id': await commonHelpers.encrypt(source_property_type_id.id),
            'destination_property_type_id': await commonHelpers.encrypt(source_property_type_id.id),
            'page_no': 1,
            'coupon_code': ''
        };

        const response = await request(app).post('/admin/driver-quotation-list').set(apiHeader).send(data);
        expect(response.body.code).toBe(149);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /admin/driver-quotation-list when helper id not found', async () => {
        const category_type_id = await BaseModel.fetchFirstObj({ 'parent_id': 0, 'is_active': 1 }, tableConstants.C2C_CATEGORIES),
            vehicle_type_id = await BaseModel.fetchFirstObj({ 'is_active': 1 }, tableConstants.C2C_VEHICLE_INFOS),
            // source_floor_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'floors' }, tableConstants.C2C_MASTER_DATA),
            source_property_type_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'property_types' }, tableConstants.C2C_MASTER_DATA),
            helper_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'helpers' }, tableConstants.C2C_MASTER_DATA);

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
            'helper_id': "12345",
            'availability_date': '2025-08-09',
            'availability_time': '08:30:00',
            'estimated_time': '180',
            'is_packing': 'true',
            'total_distance': '60',
            'source_property_type_id': await commonHelpers.encrypt(source_property_type_id.id),
            'destination_property_type_id': await commonHelpers.encrypt(source_property_type_id.id),
            'page_no': 1,
            'coupon_code': ''
        };

        const response = await request(app).post('/admin/driver-quotation-list').set(apiHeader).send(data);
        expect(response.body.code).toBe(153);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /admin/driver-quotation-list when list fetched successfully', async () => {
        const category_type_id = await BaseModel.fetchFirstObj({ 'parent_id': 0, 'is_active': 1 }, tableConstants.C2C_CATEGORIES),
            vehicle_type_id = await BaseModel.fetchFirstObj({ 'is_active': 1 }, tableConstants.C2C_VEHICLE_INFOS),
            source_floor_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'floors' }, tableConstants.C2C_MASTER_DATA),
            source_property_type_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'property_types' }, tableConstants.C2C_MASTER_DATA),
            helper_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'helpers' }, tableConstants.C2C_MASTER_DATA);

        var data = {
            'category_type_id': await commonHelpers.encrypt(category_type_id.id),
            'source_location': 'Indore, Madhya Pradesh, India',
            'source_latitude': '22.719569',
            'source_longitude': '75.857726',
            'source_floor_id': await commonHelpers.encrypt(source_floor_id.id),
            'is_source_lift': 'false',
            'destination_location': 'Ujjain',
            'destination_latitude': '22.1796',
            'destination_longitude': '75.7857',
            'destination_floor_id': await commonHelpers.encrypt(source_floor_id.id),
            'is_destination_lift': 'false',
            'add_stop': '[{"location": "vijay nagar indore","latitude": "22.7196","longitide": "22.7196"},{"location": "dewas bypass","latitude": "22.7196","longitide": "22.7196"}]',
            'category_json': '[{"is_custom_item": "0","category_id": "oeEPKd","item_id": "rb29Pa","item_name": "sofa","quantity": "1","width": null,"height": null,"depth": null,"unit_id":null,"estimated_weight": null,"estimated_weight_unit_id": null},{"is_custom_item": "1","category_id": null,"item_id": null,"item_name": "lamp","quantity": "3","width": "10","height": "20","depth": "10","unit_id": "PdRqbG","estimated_weight": "30","estimated_weight_unit_id": "ZdPwbK"}]',
            'vehicle_type_id': await commonHelpers.encrypt(vehicle_type_id.id),
            'helper_id': await commonHelpers.encrypt(helper_id.id),
            'availability_date': '2025-08-08',
            'availability_time': '11:30:00',
            'estimated_time': '180',
            'is_packing': 'true',
            'total_distance': '60',
            'source_property_type_id': '',
            'destination_property_type_id': '',
            'page_no': 1
        };

        const response = await request(app).post('/admin/driver-quotation-list').set(apiHeader).send(data);
        driver_id = response.body.data[0].id
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");

    });
    /*****************************************************************************************/
    // Create job test cases
    test('test endpoint /admin/create-job when any header missing or entered wrong', async () => {
        const response = await request(app).post('/admin/create-job').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/create-job when any keys are missing in from body ', async () => {
        const response = await request(app).post('/admin/create-job').set(apiHeader).send();
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /admin/create-job when invalid category id is given', async () => {
        const vehicle_type_id = await BaseModel.fetchFirstObj({ 'is_active': 1 }, tableConstants.C2C_VEHICLE_INFOS),
            // source_floor_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'floors' }, tableConstants.C2C_MASTER_DATA),
            source_property_type_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'property_types' }, tableConstants.C2C_MASTER_DATA),
            helper_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'helpers' }, tableConstants.C2C_MASTER_DATA);

        var data = {
            'category_type_id': "123456",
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
            'availability_date': '2025-03-28',
            'availability_time': '08:30:00',
            'estimated_time': '180',
            'is_packing': 'true',
            'driver_id': '',
            'amount': 700,
            'customer_id': '',
            'source_property_type_id': await commonHelpers.encrypt(source_property_type_id.id),
            'destination_property_type_id': await commonHelpers.encrypt(source_property_type_id.id),
            'total_distance': '60',
            'page_no': 1,
            'coupon_code': ''
        };

        const response = await request(app).post('/admin/create-job').set(apiHeader).send(data);
        expect(response.body.code).toBe(148);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /admin/create-job when invalid coupon is given', async () => {
        const category_type_id = await BaseModel.fetchFirstObj({ 'parent_id': 0, 'is_active': 1 }, tableConstants.C2C_CATEGORIES),
            vehicle_type_id = await BaseModel.fetchFirstObj({ 'is_active': 1 }, tableConstants.C2C_VEHICLE_INFOS),
            // source_floor_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'floors' }, tableConstants.C2C_MASTER_DATA),
            source_property_type_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'property_types' }, tableConstants.C2C_MASTER_DATA),
            helper_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'helpers' }, tableConstants.C2C_MASTER_DATA);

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
            'availability_date': '2025-03-28',
            'availability_time': '08:30:00',
            'estimated_time': '180',
            'is_packing': 'true',
            'driver_id': '',
            'amount': 700,
            'customer_id': '',
            'source_property_type_id': await commonHelpers.encrypt(source_property_type_id.id),
            'destination_property_type_id': await commonHelpers.encrypt(source_property_type_id.id),
            'total_distance': '60',
            'page_no': 1,
            'coupon_code': 'ABCD'
        };

        const response = await request(app).post('/admin/create-job').set(apiHeader).send(data);
        expect(response.body.code).toBe(228);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /admin/create-job when invalid driver is given', async () => {
        const category_type_id = await BaseModel.fetchFirstObj({ 'parent_id': 0, 'is_active': 1 }, tableConstants.C2C_CATEGORIES),
            vehicle_type_id = await BaseModel.fetchFirstObj({ 'is_active': 1 }, tableConstants.C2C_VEHICLE_INFOS),
            // source_floor_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'floors' }, tableConstants.C2C_MASTER_DATA),
            source_property_type_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'property_types' }, tableConstants.C2C_MASTER_DATA),
            helper_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'helpers' }, tableConstants.C2C_MASTER_DATA);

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
            'availability_date': '2025-03-28',
            'availability_time': '08:30:00',
            'estimated_time': '180',
            'is_packing': 'true',
            'driver_id': '',
            'amount': 700,
            'customer_id': '',
            'source_property_type_id': await commonHelpers.encrypt(source_property_type_id.id),
            'destination_property_type_id': await commonHelpers.encrypt(source_property_type_id.id),
            'total_distance': '60',
            'page_no': 1,
            'coupon_code': ''
        };

        const response = await request(app).post('/admin/create-job').set(apiHeader).send(data);
        expect(response.body.code).toBe(150);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /admin/create-job when avaibility date can not less than current date', async () => {
        const vehicle_type_id = await BaseModel.fetchFirstObj({ 'is_active': 1 }, tableConstants.C2C_VEHICLE_INFOS),
            // source_floor_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'floors' }, tableConstants.C2C_MASTER_DATA),
            source_property_type_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'property_types' }, tableConstants.C2C_MASTER_DATA),
            helper_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'helpers' }, tableConstants.C2C_MASTER_DATA);

        var data = {
            'category_type_id': "123456",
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
            'availability_date': '2025-03-28',
            'availability_time': '08:30:00',
            'estimated_time': '180',
            'is_packing': 'true',
            'driver_id': '',
            'amount': 700,
            'customer_id': '',
            'source_property_type_id': await commonHelpers.encrypt(source_property_type_id.id),
            'destination_property_type_id': await commonHelpers.encrypt(source_property_type_id.id),
            'total_distance': '60',
            'page_no': 1,
            'coupon_code': ''
        };

        const response = await request(app).post('/admin/create-job').set(apiHeader).send(data);
        expect(response.body.code).toBe(148);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /admin/create-job when invalid or inactive unit id', async () => {
        const category_type_id = await BaseModel.fetchFirstObj({ 'parent_id': 0, 'is_active': 1 }, tableConstants.C2C_CATEGORIES),
            vehicle_type_id = await BaseModel.fetchFirstObj({ 'is_active': 1 }, tableConstants.C2C_VEHICLE_INFOS),
            // source_floor_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'floors' }, tableConstants.C2C_MASTER_DATA),
            source_property_type_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'property_types' }, tableConstants.C2C_MASTER_DATA),
            helper_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'helpers' }, tableConstants.C2C_MASTER_DATA);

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
            'availability_date': '2025-03-28',
            'availability_time': '08:30:00',
            'estimated_time': '180',
            'is_packing': 'true',
            'driver_id': driver_id,
            'amount': 700,
            'customer_id': '',
            'source_property_type_id': await commonHelpers.encrypt(source_property_type_id.id),
            'destination_property_type_id': await commonHelpers.encrypt(source_property_type_id.id),
            'total_distance': '60',
            'page_no': 1,
            'coupon_code': ''
        };

        const response = await request(app).post('/admin/create-job').set(apiHeader).send(data);
        expect(response.body.code).toBe(156);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /admin/create-job when Invalid estimated weight id', async () => {
        const category_type_id = await BaseModel.fetchFirstObj({ 'parent_id': 0, 'is_active': 1 }, tableConstants.C2C_CATEGORIES),
            vehicle_type_id = await BaseModel.fetchFirstObj({ 'is_active': 1 }, tableConstants.C2C_VEHICLE_INFOS),
            // source_floor_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'floors' }, tableConstants.C2C_MASTER_DATA),
            source_property_type_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'property_types' }, tableConstants.C2C_MASTER_DATA),
            helper_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'helpers' }, tableConstants.C2C_MASTER_DATA);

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
            'category_json': '[{"is_custom_item": "0","category_id": "oeEPKd","item_id": "rb29Pa","item_name": "sofa","quantity": "1","width": null,"height": null,"depth": null,"unit_id":null,"estimated_weight": null,"estimated_weight_unit_id": null},{"is_custom_item": "1","category_id": null,"item_id": null,"item_name": "lamp","quantity": "3","width": "10","height": "20","depth": "10","unit_id": null,"estimated_weight": "30","estimated_weight_unit_id": "ZdPwbK"}]',
            'vehicle_type_id': await commonHelpers.encrypt(vehicle_type_id.id),
            'helper_id': await commonHelpers.encrypt(helper_id.id),
            'availability_date': '2025-03-28',
            'availability_time': '08:30:00',
            'estimated_time': '180',
            'is_packing': 'true',
            'driver_id': driver_id,
            'amount': 700,
            'customer_id': '',
            'source_property_type_id': await commonHelpers.encrypt(source_property_type_id.id),
            'destination_property_type_id': await commonHelpers.encrypt(source_property_type_id.id),
            'total_distance': '60',
            'page_no': 1,
            'coupon_code': ''
        };

        const response = await request(app).post('/admin/create-job').set(apiHeader).send(data);
        expect(response.body.code).toBe(208);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /admin/create-job when customer id required', async () => {
        const category_type_id = await BaseModel.fetchFirstObj({ 'parent_id': 0, 'is_active': 1 }, tableConstants.C2C_CATEGORIES),
            vehicle_type_id = await BaseModel.fetchFirstObj({ 'is_active': 1 }, tableConstants.C2C_VEHICLE_INFOS),
            // source_floor_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'floors' }, tableConstants.C2C_MASTER_DATA),
            source_property_type_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'property_types' }, tableConstants.C2C_MASTER_DATA),
            helper_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'helpers' }, tableConstants.C2C_MASTER_DATA);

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
            'category_json': '[{"is_custom_item": "0","category_id": "oeEPKd","item_id": "rb29Pa","item_name": "sofa","quantity": "1","width": null,"height": null,"depth": null,"unit_id":null,"estimated_weight": null,"estimated_weight_unit_id": null},{"is_custom_item": "1","category_id": null,"item_id": null,"item_name": "lamp","quantity": "3","width": "10","height": "20","depth": "10","unit_id": null,"estimated_weight": "30","estimated_weight_unit_id": null}]',
            'vehicle_type_id': await commonHelpers.encrypt(vehicle_type_id.id),
            'helper_id': await commonHelpers.encrypt(helper_id.id),
            'availability_date': '2025-03-28',
            'availability_time': '08:30:00',
            'estimated_time': '180',
            'is_packing': 'true',
            'driver_id': driver_id,
            'amount': 700,
            'customer_id': '',
            'source_property_type_id': await commonHelpers.encrypt(source_property_type_id.id),
            'destination_property_type_id': await commonHelpers.encrypt(source_property_type_id.id),
            'total_distance': '60',
            'page_no': 1,
            'coupon_code': ''
        };

        const response = await request(app).post('/admin/create-job').set(apiHeader).send(data);
        expect(response.body.code).toBe(250);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /admin/create-job when job created successfully', async () => {
        const category_type_id = await BaseModel.fetchFirstObj({ 'parent_id': 0, 'is_active': 1 }, tableConstants.C2C_CATEGORIES),
            vehicle_type_id = await BaseModel.fetchFirstObj({ 'is_active': 1 }, tableConstants.C2C_VEHICLE_INFOS),
            customer_id = await BaseModel.fetchFirstObj({ 'user_role': "customer", 'is_active': 1, 'is_deleted': 0 }, tableConstants.C2C_USERS),
            // source_floor_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'floors' }, tableConstants.C2C_MASTER_DATA),
            source_property_type_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'property_types' }, tableConstants.C2C_MASTER_DATA),
            helper_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'helpers' }, tableConstants.C2C_MASTER_DATA);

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
            'category_json': '[{"is_custom_item": "1","category_id": null,"item_id": null,"item_name": "lamp","quantity": "3","width": "10","height": "20","depth": "10","unit_id": null,"estimated_weight": "30","estimated_weight_unit_id": null}]',
            'vehicle_type_id': await commonHelpers.encrypt(vehicle_type_id.id),
            'helper_id': await commonHelpers.encrypt(helper_id.id),
            'availability_date': '2025-03-28',
            'availability_time': '08:30:00',
            'estimated_time': '180',
            'is_packing': 'true',
            'driver_id': driver_id,
            'amount': 700,
            'customer_id': await commonHelpers.encrypt(customer_id.id),
            'source_property_type_id': await commonHelpers.encrypt(source_property_type_id.id),
            'destination_property_type_id': await commonHelpers.encrypt(source_property_type_id.id),
            'total_distance': '60',
            'page_no': 1,
            'coupon_code': ''
        };

        const response = await request(app).post('/admin/create-job').set(apiHeader).send(data);
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");

    });

    /*****************************************************************************************/
    // Test cases for category list API
    test('test endpoint /admin/job-list when any header missing or entered wrong', async () => {
        const response = await request(app).get('/admin/job-list'); // set header send body data 

        expect(response.body.code).toBe(100);
        // expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/job-list for test success response', async () => {
        const response = await request(app).get(`/admin/job-list`).set(apiHeader);

        job_id = response.body.data.jobList[0].id;
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty('data');
    });

    /*****************************************************************************************/
    test('test endpoint /admin/job-detail when any header missing or entered wrong', async () => {
        const response = await request(app).post('/admin/job-detail').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/job-detail when any keys are missing in from body ', async () => {
        const response = await request(app).post('/admin/job-detail').set(apiHeader).send();
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /admin/job-detail when job id is invalid', async () => {
        const data = { job_id: "123456" };
        const response = await request(app).post('/admin/job-detail').set(apiHeader).send(data);
        expect(response.body.code).toBe(187);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /admin/job-detail when job detail fetched successfully', async () => {
        const data = { 'job_id': job_id };
        const response = await request(app).post('/admin/job-detail').set(apiHeader).send(data);
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");
    });

    /*****************************************************************************************/
    test('test endpoint /admin/update-job-amount when any header missing or entered wrong', async () => {
        const response = await request(app).patch(`/admin/update-job-amount/${job_id}`).set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/update-job-amount when job id is invalid', async () => {
        let new_job_id = job_id + 'a',
            data = {
                'amount': '1000',
                'commission': '5'
            }
        const response = await request(app).patch(`/admin/update-job-amount/${new_job_id}`).set(apiHeader).send(data);
        expect(response.body.code).toBe(187);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /admin/update-job-amount when job amount is updated successfully', async () => {
        let data = {
            'amount': '1000',
            'commission': '5'
        }
        const response = await request(app).patch(`/admin/update-job-amount/${job_id}`).set(apiHeader).send(data);
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");
    });

    /*****************************************************************************************/
    test('test endpoint /admin/reschedule-job when any header missing or entered wrong', async () => {
        const response = await request(app).patch(`/admin/reschedule-job/${job_id}`).set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/reschedule-job when job id is invalid', async () => {
        let new_job_id = job_id + 'a',
            data = {
                'availability_date': '2028-03-28',
                'availability_time': '11:30:00'
            }
        const response = await request(app).patch(`/admin/reschedule-job/${new_job_id}`).set(apiHeader).send(data);
        expect(response.body.code).toBe(187);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /admin/reschedule-job when job is rescheduled successfully', async () => {
        let data = {
            'availability_date': '2028-03-28',
            'availability_time': '11:30:00'
        }
        const response = await request(app).patch(`/admin/reschedule-job/${job_id}`).set(apiHeader).send(data);
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");
    });

    /*****************************************************************************************/
    test('test endpoint /admin/unassign-job when any header missing or entered wrong', async () => {
        const response = await request(app).patch(`/admin/unassign-job/${job_id}`).set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/unassign-job when job id is invalid', async () => {
        let new_job_id = job_id + 'a'
        const response = await request(app).patch(`/admin/unassign-job/${new_job_id}`).set(apiHeader);
        expect(response.body.code).toBe(187);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /admin/unassign-job when job is unassigned to driver successfully', async () => {
        let id = job_id;
        const response = await request(app).patch(`/admin/unassign-job/${id}`).set(apiHeader);
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");
    });

    /*****************************************************************************************/
    test('test endpoint /admin/assign-driver-list when any header missing or entered wrong', async () => {
        const response = await request(app).post('/admin/assign-driver-list').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/assign-driver-list when job id is invalid', async () => {
        const data = { job_id: "123456" };
        const response = await request(app).post('/admin/assign-driver-list').set(apiHeader).send(data);
        expect(response.body.code).toBe(187);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /admin/assign-driver-list when job detail fetched successfully', async () => {
        const data = { 'job_id': job_id };
        const response = await request(app).post('/admin/assign-driver-list').set(apiHeader).send(data);
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");
        new_driver_id = response.body.data[0].id

    });

    /*****************************************************************************************/
    test('test endpoint /admin/assign-job when any header missing or entered wrong', async () => {
        const response = await request(app).put(`/admin/assign-job/${job_id}`).set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/assign-job when job id is invalid', async () => {
        let new_job_id = job_id + 'a',
            data = {
                'driver_id': new_driver_id
            };
        const response = await request(app).put(`/admin/assign-job/${new_job_id}`).set(apiHeader).send(data);
        expect(response.body.code).toBe(187);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /admin/assign-job when job is assign to another driver successfully', async () => {
        let data = {
            'driver_id': new_driver_id
        };
        const response = await request(app).put(`/admin/assign-job/${job_id}`).set(apiHeader).send(data);
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");
    });

    test('test endpoint /admin/job-detail when job detail fetched successfully', async () => {
        const data = { 'job_id': job_id };
        const response = await request(app).post('/admin/job-detail').set(apiHeader).send(data);
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");
        remove_driver_id = response.body.data.driverList[0].id
    });

    /*****************************************************************************************/
    test('test endpoint /admin/remove-assigned-user when any header missing or entered wrong', async () => {
        const response = await request(app).delete(`/admin/remove-assigned-user/${remove_driver_id}`).set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/remove-assigned-user when job id is invalid', async () => {
        let new_remove_driver_id = remove_driver_id + 'a'
        const response = await request(app).delete(`/admin/remove-assigned-user/${new_remove_driver_id}`).set(apiHeader);
        expect(response.body.code).toBe(197);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /admin/remove-assigned-user when admin remove assigned user successfully', async () => {
        const response = await request(app).delete(`/admin/remove-assigned-user/${remove_driver_id}`).set(apiHeader);
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");
    });

    test('test endpoint /admin/assign-job when job is assign to another driver successfully', async () => {
        let data = {
            'driver_id': new_driver_id
        };
        const response = await request(app).put(`/admin/assign-job/${job_id}`).set(apiHeader).send(data);
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");
    });

    /*****************************************************************************************/
    test('test endpoint /admin/cancel-job when any header missing or entered wrong', async () => {
        const response = await request(app).patch(`/admin/cancel-job/${job_id}`).set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/cancel-job when job id is invalid', async () => {
        let new_job_id = job_id + 'a'
        const response = await request(app).patch(`/admin/cancel-job/${new_job_id}`).set(apiHeader);
        expect(response.body.code).toBe(187);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /admin/cancel-job when job is cancelled by admin successfully', async () => {
        const response = await request(app).patch(`/admin/cancel-job/${job_id}`).set(apiHeader);
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");
    });

    /*****************************************************************************************/
    test('test endpoint /admin/refund-job-amount when any header missing or entered wrong', async () => {
        const response = await request(app).patch(`/admin/refund-job-amount/${job_id}`).set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/refund-job-amount when job id is invalid', async () => {
        let new_job_id = job_id + 'a'
        const response = await request(app).patch(`/admin/refund-job-amount/${new_job_id}`).set(apiHeader);
        expect(response.body.code).toBe(187);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /admin/refund-job-amount when job is cancelled by admin and cant be refunded', async () => {
        const response = await request(app).patch(`/admin/refund-job-amount/${job_id}`).set(apiHeader);
        expect(response.body.code).toBe(263);
        expect(response.body).toHaveProperty("data");
    });

    /*****************************************************************************************/
    test('test endpoint /admin/create-job when job created successfully', async () => {
        const category_type_id = await BaseModel.fetchFirstObj({ 'parent_id': 0, 'is_active': 1 }, tableConstants.C2C_CATEGORIES),
            vehicle_type_id = await BaseModel.fetchFirstObj({ 'is_active': 1 }, tableConstants.C2C_VEHICLE_INFOS),
            customer_id = await BaseModel.fetchFirstObj({ 'user_role': "customer", 'is_active': 1, 'is_deleted': 0 }, tableConstants.C2C_USERS),
            // source_floor_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'floors' }, tableConstants.C2C_MASTER_DATA),
            source_property_type_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'property_types' }, tableConstants.C2C_MASTER_DATA),
            helper_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'helpers' }, tableConstants.C2C_MASTER_DATA);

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
            'category_json': '[{"is_custom_item": "1","category_id": null,"item_id": null,"item_name": "lamp","quantity": "3","width": "10","height": "20","depth": "10","unit_id": null,"estimated_weight": "30","estimated_weight_unit_id": null}]',
            'vehicle_type_id': await commonHelpers.encrypt(vehicle_type_id.id),
            'helper_id': await commonHelpers.encrypt(helper_id.id),
            'availability_date': '2025-03-28',
            'availability_time': '08:30:00',
            'estimated_time': '180',
            'is_packing': 'true',
            'driver_id': driver_id,
            'amount': 700,
            'customer_id': await commonHelpers.encrypt(customer_id.id),
            'source_property_type_id': await commonHelpers.encrypt(source_property_type_id.id),
            'destination_property_type_id': await commonHelpers.encrypt(source_property_type_id.id),
            'total_distance': '60',
            'page_no': 1,
            'coupon_code': ''
        };

        const response = await request(app).post('/admin/create-job').set(apiHeader).send(data);
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");

    });

    /*****************************************************************************************/
    test('test endpoint /admin/create-job when job created successfully', async () => {
        const category_type_id = await BaseModel.fetchFirstObj({ 'parent_id': 0, 'is_active': 1 }, tableConstants.C2C_CATEGORIES),
            vehicle_type_id = await BaseModel.fetchFirstObj({ 'is_active': 1 }, tableConstants.C2C_VEHICLE_INFOS),
            customer_id = await BaseModel.fetchFirstObj({ 'user_role': "customer", 'is_active': 1, 'is_deleted': 0 }, tableConstants.C2C_USERS),
            // source_floor_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'floors' }, tableConstants.C2C_MASTER_DATA),
            source_property_type_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'property_types' }, tableConstants.C2C_MASTER_DATA),
            helper_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'helpers' }, tableConstants.C2C_MASTER_DATA);

        var data = {
            'category_type_id': await commonHelpers.encrypt(category_type_id.id),
            'source_location': 'Indore',
            'source_latitude': '22.7196',
            'source_longitude': '75.8577',
            // 'source_floor_id': await commonHelpers.encrypt(source_floor_id.id),
            'is_source_lift': 'true',
            'destination_location': 'Ujjain',
            'destination_latitude': '22.7196',
            'destination_longitude': '75.8577',
            // 'destination_floor_id': await commonHelpers.encrypt(source_floor_id.id),
            'is_destination_lift': 'true',
            'add_stop': '[]',
            'category_json': '[{"is_custom_item": "1","category_id": null,"item_id": null,"item_name": "lamp","quantity": "3","width": "10","height": "20","depth": "10","unit_id": null,"estimated_weight": "30","estimated_weight_unit_id": null}]',
            'vehicle_type_id': await commonHelpers.encrypt(vehicle_type_id.id),
            'helper_id': await commonHelpers.encrypt(helper_id.id),
            'availability_date': '2026-03-28',
            'availability_time': '08:30:00',
            'estimated_time': '180',
            'is_packing': 'true',
            'driver_id': driver_id,
            'amount': 700,
            'customer_id': await commonHelpers.encrypt(customer_id.id),
            'source_property_type_id': await commonHelpers.encrypt(source_property_type_id.id),
            'destination_property_type_id': await commonHelpers.encrypt(source_property_type_id.id),
            'total_distance': '60',
            'page_no': 1,
            'coupon_code': ''
        };

        const response = await request(app).post('/admin/create-job').set(apiHeader).send(data);
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");

    });

});