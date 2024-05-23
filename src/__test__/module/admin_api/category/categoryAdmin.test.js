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
    categoryData = JSON.parse(localStorage.getItem('AdminData')).categoryData,
    parent_id,
    parent_id1;

describe('Admin category test cases', () => {

    beforeAll(async () => {
        // await BaseModel.truncateTable(tableConstants.C2C_USERS);
    });
    // Test cases for category list API
    test('test endpoint /admin/category-list when any header missing or entered wrong', async () => {
        const response = await request(app).get('/admin/category-list').set({}); // set header send body data 
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/category-list for test success response', async () => {
        const response = await request(app).get(`/admin/category-list`).set(apiHeader);
        console.log("response.body data", response.body.data[0].id);
        parent_id = response.body.data[0].id;
        
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty('data');
    });


    /************************************************************************************************/

    test('test endpoint /admin/add-category when any header missing or entered wrong', async () => {
        const response = await request(app).post('/admin/add-category').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/add-category when any keys are missing in from body ', async () => {
        const response = await request(app).post('/admin/add-category').set(apiHeader).send();
        console.log("response.body", response.body);
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /admin/add-category when parent id is wrong', async () => {

        var data = { ...categoryData };
        data.parent_id = "123456";
        const response = await request(app).post('/admin/add-category').set(apiHeader).field(data);

        expect(response.body.code).toBe(148);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /admin/add-category when category icon not given', async () => {

        var data = { ...categoryData };
        data.parent_id = parent_id;
        delete data.time;
        const response = await request(app).post('/admin/add-category').set(apiHeader).field(data);

        expect(response.body.code).toBe(202);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /admin/add-category when category added successfully', async () => {

        var data = { ...categoryData };
        const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));
        data.parent_id = parent_id;
        delete data.time;
        
        const response = await request(app).post('/admin/add-category').set(apiHeader).field(data).attach('category_icon', imageBuffer1, 'test_image.png');
        expect(response.body.code).toBe(205);
        expect(response.body).toHaveProperty("data");
        
    });
    
    test('test endpoint /admin/add-category when time is not given', async () => {
        const fetchCategory = await BaseModel.fetchAll(tableConstants.C2C_CATEGORIES);
        
        parent_id1 = await commonHelpers.encrypt(fetchCategory[3].id);
        var data = { ...categoryData };
        const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));
        data.parent_id = parent_id1;
        delete data.time;
        
        const response = await request(app).post('/admin/add-category').set(apiHeader).field(data).attach('category_icon', imageBuffer1, 'test_image.png');
        expect(response.body.code).toBe(210);
        expect(response.body).toHaveProperty("data");

    });
    
    // test('test endpoint /admin/add-category when driver signup sucessfully ', async () => {
    //     var data = { ...normalDriverDetail }
    //     const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png')),
    //         imageBuffer2 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png')),
    //         imageBuffer3 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png')),
    //         imageBuffer4 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png')),
    //         imageBuffer5 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));
    //     const response = await request(app).post('/admin/add-category').set(apiHeader).field(data).attach('vehicle_image', imageBuffer1, 'test_image.png').attach('driving_lincence', imageBuffer2, 'test_image.png').attach('gt_insurance', imageBuffer3, 'test_image.png').attach('hr_insurance', imageBuffer4, 'test_image.png').attach('pl_insurance', imageBuffer5, 'test_image.png');

    //     expect(response.body.code).toBe(200);
    //     expect(response.body).toHaveProperty("data");
    //     apiHeader['access-token'] = response.body.data.token;
    //     localStorage.setItem('apiHeader', JSON.stringify(apiHeader));

    // },8000);
    // test('test endpoint /admin/add-category when driver signup sucessfully ', async () => {
    //     var data = { ...normalDriverDetail }
    //     const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png')),
    //         imageBuffer2 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png')),
    //         imageBuffer3 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png')),
    //         imageBuffer4 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png')),
    //         imageBuffer5 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));
    //     const response = await request(app).post('/admin/add-category').set(apiHeader).field(data).attach('vehicle_image', imageBuffer1, 'test_image.png').attach('driving_lincence', imageBuffer2, 'test_image.png').attach('gt_insurance', imageBuffer3, 'test_image.png').attach('hr_insurance', imageBuffer4, 'test_image.png').attach('pl_insurance', imageBuffer5, 'test_image.png');

    //     expect(response.body.code).toBe(200);
    //     expect(response.body).toHaveProperty("data");
    //     apiHeader['access-token'] = response.body.data.token;
    //     localStorage.setItem('apiHeader', JSON.stringify(apiHeader));

    // },8000);
    // test('test endpoint /admin/add-category when driver signup sucessfully ', async () => {
    //     var data = { ...normalDriverDetail }
    //     const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png')),
    //         imageBuffer2 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png')),
    //         imageBuffer3 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png')),
    //         imageBuffer4 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png')),
    //         imageBuffer5 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));
    //     const response = await request(app).post('/admin/add-category').set(apiHeader).field(data).attach('vehicle_image', imageBuffer1, 'test_image.png').attach('driving_lincence', imageBuffer2, 'test_image.png').attach('gt_insurance', imageBuffer3, 'test_image.png').attach('hr_insurance', imageBuffer4, 'test_image.png').attach('pl_insurance', imageBuffer5, 'test_image.png');

    //     expect(response.body.code).toBe(200);
    //     expect(response.body).toHaveProperty("data");
    //     apiHeader['access-token'] = response.body.data.token;
    //     localStorage.setItem('apiHeader', JSON.stringify(apiHeader));

    // },8000);

    // test('test endpoint /admin/add-category when successfully', async () => {
    //     let data = { ...addCouponData };
    //     data.coupon_code = 'FLAT60'
    //     const response = await request(app).post('/admin/add-category').set(apiHeader).send(data),
    //         resBody = response.body;
    //     expect(response.body.code).toBe(225);
    // });

    // test('test endpoint /admin/add-category when coupon already exists', async () => {
    //     let data = { ...addCouponData }
    //     const response = await request(app).post('/admin/add-category').set(apiHeader).send(data),
    //         resBody = response.body;
    //     expect(response.body.code).toBe(194);
    // });

    // test('test endpoint /admin/add-category when coupon is being edited but entered coupon already exists', async () => {
    //     const fetchCoupon = await BaseModel.fetchAll(tableConstants.C2C_COUPONS);

    //     let data = { ...addCouponData };
    //     data.action = 2;
    //     data.coupon_id = await commonHelpers.encrypt(fetchCoupon[1].id);
    //     const response = await request(app).post('/admin/add-category').set(apiHeader).send(data);
    //     expect(response.body.code).toBe(194);
    // });

    // test('test endpoint /admin/add-category when coupon is being edited but given wrong coupon id', async () => {
    //     let data = { ...addCouponData };
    //     data.action = 2
    //     data.coupon_code = 'FLAT70';
    //     data.coupon_id = await commonHelpers.encrypt(2000)
    //     console.log("data val", data);
    //     const response = await request(app).post('/admin/add-category').set(apiHeader).send(data);
    //     expect(response.body.code).toBe(193);
    // });

    // test('test endpoint /admin/add-category when coupon is edited successfully', async () => {
    //     const fetchCoupon = await BaseModel.fetchAll(tableConstants.C2C_COUPONS);
    //     let data = { ...addCouponData };
    //     data.action = 2
    //     data.coupon_id = await commonHelpers.encrypt(fetchCoupon[0].id)

    //     const response = await request(app).post('/admin/add-category').set(apiHeader).send(data);
    //     expect(response.body.code).toBe(226);
    // });
    /*******************************************************************************/


});