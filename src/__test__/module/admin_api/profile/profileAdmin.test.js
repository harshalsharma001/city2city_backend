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
    profileData = JSON.parse(localStorage.getItem('AdminData')).profileData,
    serviceChargeId,
    rating_id;

describe('Admin profile test cases', () => {

    beforeAll(async () => {
        // await BaseModel.truncateTable(tableConstants.C2C_USERS);
        // await BaseModel.truncateTable(tableConstants.C2C_VEHICLE_INFOS);
        // await BaseModel.truncateTable(tableConstants.C2C_MASTER_DATA);

    });

    /*******************************************************************************/
    // dashboard test cases
    test('test endpoint /admin/fetch-admin-profile when any header missing or entered wrong', async () => {
        const response = await request(app).get('/admin/fetch-admin-profile').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/fetch-admin-profile when dashboard data displayed successfully', async () => {

        const response = await request(app).get('/admin/fetch-admin-profile').set(apiHeader);
        console.log("response.body of setting", response.body);
        // master_id = response.body.data.colours[0].id;
        expect(response.body.code).toBe(200);
    });
   
    /*******************************************************************************/
    test('test endpoint /admin/update-profile when any header missing or entered wrong', async () => {
        const response = await request(app).post('/admin/update-profile').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/update-profile when any keys are missing in from body ', async () => {
        const response = await request(app).post('/admin/update-profile').set(apiHeader).send();
        expect(response.body.code).toBe(105);
    });

  test('test endpoint /admin/update-profile when update category', async () => {
        
        // var data = { ...categoryData };
        var data = {'full_name':"New admin"}
        const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));
        data.category_id = parent_id1;
        delete data.parent_id;
        // delete data.time;
        const response = await request(app).post('/admin/update-profile').set(apiHeader).field(data).attach('category_icon', imageBuffer1, 'test_image.png');
    
        expect(response.body.code).toBe(210);
        expect(response.body).toHaveProperty("data");
  });




    test('test endpoint /admin/update-profile when invalid rating id is given', async () => {

        var data = {full_name};

        const response = await request(app).post('/admin/update-profile').set(apiHeader).send(data);
        expect(response.body.code).toBe(195);

    });

    test('test endpoint /admin/update-profile when service charge updated successfully', async () => {

        var data = {
            review_title:"Dummy title",
            review_desc:"Dummy rating description",
            rating:"4",
            rating_id:rating_id
        };

        const response = await request(app).post('/admin/update-profile').set(apiHeader).send(data);
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");

    });
    /************************************************************************************/

    test('test endpoint /admin/change-password when any header missing or entered wrong', async () => {
        const response = await request(app).patch('/admin/change-password').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/change-password when any keys are missing in from body ', async () => {
        const response = await request(app).patch('/admin/change-password').set(apiHeader).send();
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /admin/change-password when old password not match', async () => {

        var data = {...profileData};
        data.old_password = "Admin@123456"

        const response = await request(app).patch('/admin/change-password').set(apiHeader).send(data);
        expect(response.body.code).toBe(248);

    });

    test('test endpoint /admin/change-password when service charge updated successfully', async () => {

        var data = {...profileData};
        
        const response = await request(app).patch('/admin/change-password').set(apiHeader).send(data);
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");

    });
    
    /************************************************************************************/


});