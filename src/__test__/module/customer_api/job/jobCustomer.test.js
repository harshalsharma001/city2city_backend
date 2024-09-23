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
    normalUserDetail = JSON.parse(localStorage.getItem('userDetails')).normalUserDetail,
    job_id,
    temp_id,
    intent_id,
    driver_id;

describe('Customer job test cases', () => {

    /*****************************************************************************************/
    // Customer login
    test('test endpoint /customer-api/v1/login when enter correct email and login successfully', async () => {
        var data = { ...normalUserDetail }

        let sendData = { signup_type: data.signup_type, email: data.email, password: data.password };

        const response = await request(app).post('/customer-api/v1/login').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(resBody.code).toBe(200);
        apiHeader['access-token'] = response.body.data.token;
        localStorage.setItem('apiHeader', JSON.stringify(apiHeader));

        await BaseModel.updateObj({ 'stripe_customer_id': 'cus_QmRbmon5PLqf5k' }, { 'email': data.email }, tableConstants.C2C_USERS);

    });

    /*****************************************************************************************/

    test('test endpoint /customer-api/v1/driver-list when any header missing or entered wrong', async () => {
        const response = await request(app).post('/customer-api/v1/driver-list').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /customer-api/v1/driver-list when any keys are missing in from body ', async () => {
        const response = await request(app).post('/customer-api/v1/driver-list').set(apiHeader).send();
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /customer-api/v1/driver-list when avaibility date can not less than current date', async () => {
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

        const response = await request(app).post('/customer-api/v1/driver-list').set(apiHeader).send(data);
        expect(response.body.code).toBe(192);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /customer-api/v1/driver-list when category id not found', async () => {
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

        const response = await request(app).post('/customer-api/v1/driver-list').set(apiHeader).send(data);
        expect(response.body.code).toBe(148);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /customer-api/v1/driver-list when vehicle type id not found', async () => {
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

        const response = await request(app).post('/customer-api/v1/driver-list').set(apiHeader).send(data);
        expect(response.body.code).toBe(149);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /customer-api/v1/driver-list when helper id not found', async () => {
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

        const response = await request(app).post('/customer-api/v1/driver-list').set(apiHeader).send(data);
        expect(response.body.code).toBe(153);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /customer-api/v1/driver-list when list fetched successfully', async () => {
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

        const response = await request(app).post('/customer-api/v1/driver-list').set(apiHeader).send(data);
        driver_id = response.body.data[0].id
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");

    });

    /*****************************************************************************************/
    // Create job test cases
    test('test endpoint /customer-api/v1/accept-job when any header missing or entered wrong', async () => {
        const response = await request(app).post('/customer-api/v1/accept-job').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /customer-api/v1/accept-job when any keys are missing in from body ', async () => {
        const response = await request(app).post('/customer-api/v1/accept-job').set(apiHeader).send();
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /customer-api/v1/accept-job when invalid category id is given', async () => {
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

        const response = await request(app).post('/customer-api/v1/accept-job').set(apiHeader).send(data);
        expect(response.body.code).toBe(148);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /customer-api/v1/accept-job when invalid coupon is given', async () => {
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

        const response = await request(app).post('/customer-api/v1/accept-job').set(apiHeader).send(data);
        expect(response.body.code).toBe(228);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /customer-api/v1/accept-job when invalid driver is given', async () => {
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

        const response = await request(app).post('/customer-api/v1/accept-job').set(apiHeader).send(data);
        expect(response.body.code).toBe(150);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /customer-api/v1/accept-job when avaibility date can not less than current date', async () => {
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

        const response = await request(app).post('/customer-api/v1/accept-job').set(apiHeader).send(data);
        expect(response.body.code).toBe(148);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /customer-api/v1/accept-job when invalid or inactive unit id', async () => {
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

        const response = await request(app).post('/customer-api/v1/accept-job').set(apiHeader).send(data);
        expect(response.body.code).toBe(156);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /customer-api/v1/accept-job when Invalid estimated weight id', async () => {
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

        const response = await request(app).post('/customer-api/v1/accept-job').set(apiHeader).send(data);
        expect(response.body.code).toBe(208);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /customer-api/v1/accept-job when job accepted successfully', async () => {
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

        const response = await request(app).post('/customer-api/v1/accept-job').set(apiHeader).send(data);
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");
        temp_id = response.body.data.temp_id

    });

    /*****************************************************************************************/
    test('test endpoint  /customer-api/v1/create-payment-intent when any header missing or entered wrong', async () => {
        const response = await request(app).post(`/customer-api/v1/create-payment-intent`).set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint  /customer-api/v1/create-payment-intent when all fields are required', async () => {
        const response = await request(app).post(`/customer-api/v1/create-payment-intent`).set(apiHeader).send({ 'job_id': temp_id })
        expect(response.body.code).toBe(105);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint  /customer-api/v1/create-payment-intent when customer create payment intent successfully', async () => {
        const response = await request(app).post(`/customer-api/v1/create-payment-intent`).set(apiHeader).send({ 'job_id': temp_id, 'payment_card_id': 'card_1PusjEBPUK3SSOQFlBjtxVc2' })
        expect(response.body.code).toBe(218);
        expect(response.body).toHaveProperty("data");
        intent_id = response.body.data.intent_id;
    });

    /*****************************************************************************************/
    test('test endpoint  /customer-api/v1/save-job when any header missing or entered wrong', async () => {
        const response = await request(app).post(`/customer-api/v1/save-job`).set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint  /customer-api/v1/save-job when all fields are required', async () => {
        const response = await request(app).post(`/customer-api/v1/save-job`).set(apiHeader).send({ 'temp_id': temp_id })
        expect(response.body.code).toBe(105);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint  /customer-api/v1/save-job when customer save job and payment is incomplete', async () => {

        const response = await request(app).post(`/customer-api/v1/save-job`).set(apiHeader).send({ 'temp_id': temp_id, payment_summery: {}, 'payment_intent_id': intent_id })
        expect(response.body.code).toBe(273);
        expect(response.body).toHaveProperty("data");
    });

    /*****************************************************************************************/
    test('test endpoint  /customer-api/v1/coupon-list when any header missing or entered wrong', async () => {
        const response = await request(app).get(`/customer-api/v1/coupon-list`).set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint  /customer-api/v1/coupon-list when customer fetch drivers last location for job successfully', async () => {
        const response = await request(app).get(`/customer-api/v1/coupon-list`).set(apiHeader)
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");

    });

    /*****************************************************************************************/
    // Test cases for Customer job list API
    test('test endpoint /Customer-api/v1/job-list when any header missing or entered wrong', async () => {
        const response = await request(app).get('/Customer-api/v1/job-list'); // set header send body data 

        expect(response.body.code).toBe(100);
        // expect(response.body.code).toBe(100);
    });

    test('test endpoint /Customer-api/v1/job-list when any key is missing', async () => {
        const response = await request(app).get('/Customer-api/v1/job-list').set(apiHeader); // set header send body data 

        expect(response.body.code).toBe(105);
    });

    test('test endpoint /Customer-api/v1/job-list for pending list test success response', async () => {
        const response = await request(app).get(`/Customer-api/v1/job-list`).set(apiHeader).query({ 'type': 'pending' });

        job_id = response.body.data.jobList[0].id;
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty('data');
    });

    /*****************************************************************************************/
    test('test endpoint /Customer-api/v1/job-details when any header missing or entered wrong', async () => {
        const response = await request(app).get(`/Customer-api/v1/job-details/${job_id}`).set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /Customer-api/v1/job-details when job detail fetched successfully', async () => {
        const response = await request(app).get(`/Customer-api/v1/job-details/${job_id}`).set(apiHeader)
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");
        driver_id = response.body.data.driver_id;
    });

    /*****************************************************************************************/
    test('test endpoint /customer-api/v1/track-job when any header missing or entered wrong', async () => {
        const response = await request(app).get(`/customer-api/v1/track-job`).set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /customer-api/v1/track-job when job id is invalid', async () => {
        const response = await request(app).get(`/customer-api/v1/track-job`).set(apiHeader).query({ 'job_id': job_id + 'a' })
        expect(response.body.code).toBe(187);

    });

    test('test endpoint /customer-api/v1/track-job when job tracked successfully', async () => {
        const response = await request(app).get(`/customer-api/v1/track-job`).set(apiHeader).query({ 'job_id': job_id })
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");

    });

    /*****************************************************************************************/
    test('test endpoint  /customer-api/v1/driver-last-location when any header missing or entered wrong', async () => {
        const response = await request(app).get(`/customer-api/v1/driver-last-location`).set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint  /customer-api/v1/driver-last-location when job id is invalid', async () => {
        const response = await request(app).get(`/customer-api/v1/driver-last-location`).set(apiHeader).query({ 'driver_id': driver_id + 'a' })
        expect(response.body.code).toBe(150);

    });

    test('test endpoint  /customer-api/v1/driver-last-location when customer fetch drivers last location for job successfully', async () => {
        const response = await request(app).get(`/customer-api/v1/driver-last-location`).set(apiHeader).query({ 'driver_id': driver_id })
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");

    });

    /*****************************************************************************************/
    test('test endpoint /customer-api/v1/cancel-job when any header missing or entered wrong', async () => {
        const response = await request(app).patch(`/customer-api/v1/cancel-job/${job_id}`).set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /customer-api/v1/cancel-job when job id is invalid', async () => {
        const response = await request(app).patch(`/customer-api/v1/cancel-job/${job_id}a`).set(apiHeader)
        expect(response.body.code).toBe(187);

    });

    test('test endpoint /customer-api/v1/cancel-job when is cancelled by customer successfully', async () => {
        const response = await request(app).patch(`/customer-api/v1/cancel-job/${job_id}`).set(apiHeader)
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /Customer-api/v1/job-list for pending list test success response', async () => {
        const response = await request(app).get(`/Customer-api/v1/job-list`).set(apiHeader).query({ 'type': 'all' });

        job_id = response.body.data.jobList[0].id;
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty('data');
    });

    /*****************************************************************************************/
    test('test endpoint  /customer-api/v1/give-review-rating when any header missing or entered wrong', async () => {
        const response = await request(app).post(`/customer-api/v1/give-review-rating`).set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint  /customer-api/v1/give-review-rating when all field are required for rating', async () => {
        const response = await request(app).post(`/customer-api/v1/give-review-rating`).set(apiHeader).send({ 'job_id': job_id, 'rating': '4' })
        expect(response.body.code).toBe(105);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint  /customer-api/v1/give-review-rating when customer give review & rating for complete job successfully', async () => {
        const response = await request(app).post(`/customer-api/v1/give-review-rating`).set(apiHeader).send({ 'job_id': job_id, 'rating': '4', 'review': 'Good work' })
        expect(response.body.code).toBe(200);

    });

    test('test endpoint  /customer-api/v1/give-review-rating when customer already given review & rating for complete job', async () => {
        const response = await request(app).post(`/customer-api/v1/give-review-rating`).set(apiHeader).send({ 'job_id': job_id, 'rating': '4', 'review': 'Good work' })
        expect(response.body.code).toBe(217);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /Customer-api/v1/job-details when job detail fetched successfully', async () => {
        const response = await request(app).get(`/Customer-api/v1/job-details/${job_id}`).set(apiHeader)
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");

    });

});