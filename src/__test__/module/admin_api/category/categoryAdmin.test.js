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
    parent_id1,
    category_id;

describe('Admin category test cases', () => {

    beforeAll(async () => {
        // await BaseModel.truncateTable(tableConstants.C2C_CATEGORIES);
        await BaseModel.deleteObjWhereNot({'parent_id':0},tableConstants.C2C_CATEGORIES);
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
        category_id = await commonHelpers.encrypt(fetchCategory[0].id);
        var data = { ...categoryData };
        const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));
        data.parent_id = parent_id1;
        delete data.time;
        
        const response = await request(app).post('/admin/add-category').set(apiHeader).field(data).attach('category_icon', imageBuffer1, 'test_image.png');
        expect(response.body.code).toBe(210);
        expect(response.body).toHaveProperty("data");

    });

    // test('test endpoint /admin/add-category when update category', async () => {
    //     // const fetchCategory = await BaseModel.fetchAll(tableConstants.C2C_CATEGORIES);
        
    //     // parent_id1 = await commonHelpers.encrypt(fetchCategory[0].id);
    //     var data = { ...categoryData };
    //     const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));
    //     data.category_id = parent_id1;
    //     delete data.parent_id;
    //     // delete data.time;
    //     console.log("data value to update", data);
    //     const response = await request(app).post('/admin/add-category').set(apiHeader).field(data).attach('category_icon', imageBuffer1, 'test_image.png');
    //     console.log("response at last", response.body);
    //     expect(response.body.code).toBe(210);
    //     expect(response.body).toHaveProperty("data");

    // });

    // Test cases for delete category API
    test('test endpoint /admin/delete-category/:category_id when any header missing or entered wrong', async () => {
        const response = await request(app).delete('/admin/delete-category/:category_id').set({}); // set header send body data 
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/delete-category/:category_id when any header missing or entered wrong', async () => {
        var header = { ...apiHeader };
        header['access-token'] = '';
        const response = await request(app).delete('/admin/delete-category/:category_id').set(header); // set header send body data 
        expect(response.body.code).toBe(103);
    });

    test('test endpoint /admin/delete-category/:category_id when trying to delete masterData', async () => {
        const response = await request(app).delete(`/admin/delete-category/${category_id}`).set(apiHeader);
        console.log("delete category response.body", response.body);
        expect(response.body.code).toBe(185);
        expect(response.body).toHaveProperty('data');
    });
    
    test('test endpoint /admin/delete-category/:category_id to delete category', async () => {
        const response = await request(app).delete(`/admin/delete-category/${parent_id1}`).set(apiHeader);
        console.log("delete category response.body", response.body);
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty('data');
    });
    /*******************************************************************************/


});