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
    addCouponData = JSON.parse(localStorage.getItem('AdminData')).addCouponData,
    tutorialData = JSON.parse(localStorage.getItem('AdminData')).tutorialData,
    passcode = "",
    coupon_id;

describe('Admin tutorial test cases', () => {

    beforeAll(async () => {
        await BaseModel.truncateTable(tableConstants.C2C_TUTORIAL);
    });

    // add/edit/update tutorial

    test('test endpoint /admin/update-tutorial when any header missing or entered wrong', async () => {
        const response = await request(app).post('/admin/update-tutorial').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/update-tutorial when any keys are missing in from body ', async () => {
        const response = await request(app).post('/admin/update-tutorial').set(apiHeader).send();
        console.log("response.body", response.body);
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /admin/update-tutorial when add tutorial but video is not given', async () => {

        const fetchCategory = await BaseModel.fetchAll(tableConstants.C2C_CATEGORIES);

        var data = { ...tutorialData };
        data.category_id = await commonHelpers.encrypt(fetchCategory[0].id);
        const response = await request(app).post('/admin/update-tutorial').set(apiHeader).field(data);

        expect(response.body.code).toBe(242);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /admin/update-tutorial when add tutorial but wrong category id given', async () => {
        var data = { ...tutorialData };
        data.category_id = "123456";

        const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_video.mp4')),
            imageBuffer2 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_video.mp4')),
            imageBuffer3 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_video.mp4'));
        const response = await request(app).post('/admin/update-tutorial').set(apiHeader).field(data).attach('videos', imageBuffer1, 'test_video.mp4').attach('videos', imageBuffer2, 'test_video.mp4').attach('videos', imageBuffer3, 'test_video.mp4');

        expect(response.body.code).toBe(148);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /admin/update-tutorial when add tutorial but video extension not allowed', async () => {
        const fetchCategory = await BaseModel.fetchAll(tableConstants.C2C_CATEGORIES);

        var data = { ...tutorialData };
        data.category_id = await commonHelpers.encrypt(fetchCategory[0].id);

        const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));
        const response = await request(app).post('/admin/update-tutorial').set(apiHeader).field(data).attach('videos', imageBuffer1, 'test_image.png');

        expect(response.body.code).toBe(198);
        expect(response.body).toHaveProperty("data");
    });

    test('test endpoint /admin/update-tutorial when add tutorial but video video limit is exceeding', async () => {
        const fetchCategory = await BaseModel.fetchAll(tableConstants.C2C_CATEGORIES);

        var data = { ...tutorialData };
        data.category_id = await commonHelpers.encrypt(fetchCategory[0].id);

        const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_video.mp4')),
            imageBuffer2 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_video.mp4')),
            imageBuffer3 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_video.mp4')),
            imageBuffer4 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_video.mp4')),
            imageBuffer5 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_video.mp4'));
        const response = await request(app).post('/admin/update-tutorial').set(apiHeader).field(data).attach('videos', imageBuffer1, 'test_video.mp4').attach('videos', imageBuffer2, 'test_video.mp4').attach('videos', imageBuffer3, 'test_video.mp4').attach('videos', imageBuffer4, 'test_video.mp4').attach('videos', imageBuffer5, 'test_video.mp4');

        expect(response.body.code).toBe(240);
        expect(response.body).toHaveProperty("data");
    });

    test('test endpoint /admin/update-tutorial when add tutorial successfully', async () => {
        const fetchCategory = await BaseModel.fetchAll(tableConstants.C2C_CATEGORIES);

        var data = { ...tutorialData };
        data.category_id = await commonHelpers.encrypt(fetchCategory[0].id);

        const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_video.mp4'));
        const response = await request(app).post('/admin/update-tutorial').set(apiHeader).field(data).attach('videos', imageBuffer1, 'test_video.mp4');

        expect(response.body.code).toBe(200);
    });
    
    test('test endpoint /admin/update-tutorial when update tutorial but given invalid tutorial id', async () => {
        // const fetchCategory = await BaseModel.fetchAll(tableConstants.C2C_CATEGORIES),
        // fetchTutorial = await BaseModel.fetchAll(tableConstants.C2C_TUTORIAL);

        var data = { ...tutorialData };
        data.type = "update"
        // data.category_id = await commonHelpers.encrypt(fetchCategory[0].id);
        // data.tutorial_id = await commonHelpers.encrypt(fetchTutorial[0].id);
        data.tutorial_id = "123456";

        const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_video.mp4'));
        const response = await request(app).post('/admin/update-tutorial').set(apiHeader).field(data).attach('videos', imageBuffer1, 'test_video.mp4');

        expect(response.body.code).toBe(241);
    });

    test('test endpoint /admin/update-tutorial when update tutorial but description and videos both fields data are not given', async () => {
        const fetchTutorial = await BaseModel.fetchAll(tableConstants.C2C_TUTORIAL);
        // fetchCategory = await BaseModel.fetchAll(tableConstants.C2C_CATEGORIES);

        var data = { ...tutorialData };
        data.type = "update"
        // data.category_id = await commonHelpers.encrypt(fetchCategory[0].id);
        data.tutorial_id = await commonHelpers.encrypt(fetchTutorial[0].id);
        delete data.description;
        const response = await request(app).post('/admin/update-tutorial').set(apiHeader).field(data);

        expect(response.body.code).toBe(245);
    });

    test('test endpoint /admin/update-tutorial when update tutorial success with video and description', async () => {
        const fetchTutorial = await BaseModel.fetchAll(tableConstants.C2C_TUTORIAL);
        // fetchCategory = await BaseModel.fetchAll(tableConstants.C2C_CATEGORIES);

        var data = { ...tutorialData };
        data.type = "update"
        // data.category_id = await commonHelpers.encrypt(fetchCategory[0].id);
        data.tutorial_id = await commonHelpers.encrypt(fetchTutorial[0].id);

        const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_video.mp4'));
        const response = await request(app).post('/admin/update-tutorial').set(apiHeader).field(data).attach('videos', imageBuffer1, 'test_video.mp4');

        expect(response.body.code).toBe(200);
    }, 6000);

//     test('test endpoint /admin/update-tutorial when update tutorial successfully', async () => {
//         const fetchTutorial = await BaseModel.fetchAll(tableConstants.C2C_TUTORIAL);
//         // fetchCategory = await BaseModel.fetchAll(tableConstants.C2C_CATEGORIES);

//         var data = { ...tutorialData };
//         data.type = "update"
//         // data.category_id = await commonHelpers.encrypt(fetchCategory[0].id);
//         data.tutorial_id = await commonHelpers.encrypt(fetchTutorial[0].id);
//         data.vid_id = '';

//         console.log("datadata>>>>>", data);
//         const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_video.mp4'));
//         const response = await request(app).post('/admin/update-tutorial').set(apiHeader).field(data).attach('videos', imageBuffer1, 'test_video.mp4').attach('videos', imageBuffer1, 'test_video.mp4');
// console.log("response value to update ", response.body);
//         expect(response.body.code).toBe(200);
//     }, 6000);

    test('test endpoint /admin/update-tutorial when user is trying to add tutorial for same category', async () => {
        const fetchTutorial = await BaseModel.fetchAll(tableConstants.C2C_TUTORIAL),
            fetchCategory = await BaseModel.fetchAll(tableConstants.C2C_CATEGORIES);
console.log("where are we");
        var data = { ...tutorialData };
        console.log("data check", data);
        data.type = "add"
        data.category_id = await commonHelpers.encrypt(fetchCategory[0].id);
        // data.tutorial_id = await commonHelpers.encrypt(fetchTutorial[0].id);
console.log("data adding again", data);
        const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_video.mp4'));
        const response = await request(app).post('/admin/update-tutorial').set(apiHeader).field(data).attach('videos', imageBuffer1, 'test_video.mp4');

        console.log("response.body result", response.body);

        expect(response.body.code).toBe(243);
    });

    // test('test endpoint /admin/update-tutorial when delete tutorial success', async () => {
    //     const fetchTutorial = await BaseModel.fetchAll(tableConstants.C2C_TUTORIAL);

    //     console.log("fetchTutorial value", fetchTutorial);
    //     var data = { ...tutorialData };
    //     data.type = "delete"
    //     // data.category_id = await commonHelpers.encrypt(fetchCategory[0].id);
    //     data.tutorial_id = await commonHelpers.encrypt(fetchTutorial[0].id);
    //     console.log("datadatadatadatadatadatadata", data);
      
    //     const response = await request(app).post('/admin/update-tutorial').set(apiHeader).field(data)
    //     console.log("get response response", response.body);
    //     expect(response.body.code).toBe(200);
    // });
    
    // test('test endpoint /admin/update-tutorial when delete tutorial but there is only one video', async () => {
    //     const fetchTutorial = await BaseModel.fetchAll(tableConstants.C2C_TUTORIAL);
    //     // fetchCategory = await BaseModel.fetchAll(tableConstants.C2C_CATEGORIES);

    //     console.log("fetchTutorial value", fetchTutorial);
    //     var data = { ...tutorialData };
    //     data.type = "delete"
    //     // data.category_id = await commonHelpers.encrypt(fetchCategory[0].id);
    //     data.tutorial_id = await commonHelpers.encrypt(fetchTutorial[0].id);
    //     console.log("datadatadatadatadatadatadata", data);
      
    //     const response = await request(app).post('/admin/update-tutorial').set(apiHeader).field(data)
    //     console.log("get response response", response.body);
    //     expect(response.body.code).toBe(242);
    // });

    
    /*******************************************************************************/
    // coupon list

    test('test endpoint /admin/fetch-tutorial when any header missing or entered wrong', async () => {
        const response = await request(app).get('/admin/fetch-tutorial').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/fetch-tutorial when coupon list displayed successfully', async () => {

        const response = await request(app).get('/admin/fetch-tutorial').set(apiHeader);
        expect(response.body.code).toBe(200);
    });
});