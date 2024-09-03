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
    normalDriverDetail = JSON.parse(localStorage.getItem('userDetails')).normalDriverDetail,
    normalDriverDetail1 = JSON.parse(localStorage.getItem('userDetails')).normalDriverDetail1,
    socialUserDetail = JSON.parse(localStorage.getItem('userDetails')).socialUserDetail,
    passcode = ""

describe('driver auth test cases', () => {

    // beforeAll(async () => {
    //     await BaseModel.truncateTable(tableConstants.C2C_USERS);
    // });

    // Test cases for driver signup api 

    test('test endpoint /driver-api/v1/signup when any header missing or entered wrong', async () => {
        const response = await request(app).post('/driver-api/v1/signup').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /driver-api/v1/signup when any keys are missing in from body ', async () => {
        const response = await request(app).post('/driver-api/v1/signup').set(apiHeader).send();
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /driver-api/v1/signup when one keys is missing in from body ', async () => {
        var data = { ...normalDriverDetail }
        delete data.email;

        const response = await request(app).post('/driver-api/v1/signup').set(apiHeader).send(data);
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /driver-api/v1/signup when driver signup sucessfully ', async () => {
        var data = { ...normalDriverDetail }
        const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png')),
            imageBuffer2 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png')),
            imageBuffer3 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png')),
            imageBuffer4 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png')),
            imageBuffer5 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));
        const response = await request(app).post('/driver-api/v1/signup').set(apiHeader).field(data).attach('vehicle_image', imageBuffer1, 'test_image.png').attach('driving_lincence', imageBuffer2, 'test_image.png').attach('gt_insurance', imageBuffer3, 'test_image.png').attach('hr_insurance', imageBuffer4, 'test_image.png').attach('pl_insurance', imageBuffer5, 'test_image.png');

        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");
        apiHeader['access-token'] = response.body.data.token;
        localStorage.setItem('apiHeader', JSON.stringify(apiHeader));

    }, 7000);

    test('test endpoint /driver-api/v1/signup when driver signup sucessfully for second driver', async () => {
        var data = { ...normalDriverDetail1 }
        const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png')),
            imageBuffer2 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png')),
            imageBuffer3 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png')),
            imageBuffer4 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png')),
            imageBuffer5 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));
        const response = await request(app).post('/driver-api/v1/signup').set(apiHeader).field(data).attach('vehicle_image', imageBuffer1, 'test_image.png').attach('driving_lincence', imageBuffer2, 'test_image.png').attach('gt_insurance', imageBuffer3, 'test_image.png').attach('hr_insurance', imageBuffer4, 'test_image.png').attach('pl_insurance', imageBuffer5, 'test_image.png');

        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");
        apiHeader['access-token'] = response.body.data.token;
        localStorage.setItem('apiHeader', JSON.stringify(apiHeader));

    }, 7000);

    test('test endpoint /driver-api/v1/signup when email is already used', async () => {
        var data = { ...normalDriverDetail }

        const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png')),
            imageBuffer2 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png')),
            imageBuffer3 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png')),
            imageBuffer4 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png')),
            imageBuffer5 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));
        const response = await request(app).post('/driver-api/v1/signup').set(apiHeader).field(data).attach('vehicle_image', imageBuffer1, 'test_image.png').attach('driving_lincence', imageBuffer2, 'test_image.png').attach('gt_insurance', imageBuffer3, 'test_image.png').attach('hr_insurance', imageBuffer4, 'test_image.png').attach('pl_insurance', imageBuffer5, 'test_image.png');
        expect(response.body.code).toBe(117);

    });

    test('test endpoint /driver-api/v1/signup when phone number is already used', async () => {
        var data = { ...normalDriverDetail }
        data.email = `a${data.email}`
        const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png')),
            imageBuffer2 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png')),
            imageBuffer3 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png')),
            imageBuffer4 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png')),
            imageBuffer5 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));
        const response = await request(app).post('/driver-api/v1/signup').set(apiHeader).field(data).attach('vehicle_image', imageBuffer1, 'test_image.png').attach('driving_lincence', imageBuffer2, 'test_image.png').attach('gt_insurance', imageBuffer3, 'test_image.png').attach('hr_insurance', imageBuffer4, 'test_image.png').attach('pl_insurance', imageBuffer5, 'test_image.png');
        expect(response.body.code).toBe(118);

    });

    test('test endpoint /driver-api/v1/signup when vehicle image is required ', async () => {
        var data = { ...normalDriverDetail }
        const response = await request(app).post('/driver-api/v1/signup').set(apiHeader).send(data);
        expect(response.body.code).toBe(124);

    });

    // Test cases for driver normal login API
    test('test endpoint /driver-api/v1/login when any header missing or entered wrong', async () => {
        const response = await request(app).post('/driver-api/v1/login').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /driver-api/v1/login when entered invalid email format', async () => {
        let sendData = { email: 'username@gmail', password: 'Mindiii@123' };
        const response = await request(app).post('/driver-api/v1/login').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /driver-api/v1/login when entered invalid email and user not found', async () => {
        let data = { signup_type: 'normal', email: 'username@gmail.com', password: 'Mindiii@1234' };
        const response = await request(app).post('/driver-api/v1/login').set(apiHeader).send(data),
            resBody = response.body;
        expect(response.body.code).toBe(107);
    });

    test('test endpoint /driver-api/v1/login when enter correct email but wrong password', async () => {
        var data = { ...normalDriverDetail }
        let sendData = { signup_type: data.signup_type, email: data.email, password: 'Wrong@123' };

        const response = await request(app).post('/driver-api/v1/login').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(resBody.code).toBe(111);
    });

    test('test endpoint /driver-api/v1/login when enter correct email and login successfully', async () => {
        var data = { ...normalDriverDetail }
        let sendData = { signup_type: data.signup_type, email: data.email, password: data.password };

        const response = await request(app).post('/driver-api/v1/login').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(resBody.code).toBe(200);
    });

    // test cases for social login api 

    test('test endpoint /driver-api/v1/login when any header missing or entered wrong', async () => {
        const response = await request(app).post('/driver-api/v1/login').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /driver-api/v1/login when entered invalid email format', async () => {
        let sendData = { signup_type: 'normal', email: 'username@gmail', password: 'Mindiii@123' };
        const response = await request(app).post('/driver-api/v1/login').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /driver-api/v1/login when entered wrong social id', async () => {
        var data = { ...socialUserDetail }
        let sendData = { signup_type: data.signup_type, social_id: 'neha123' };
        const response = await request(app).post('/driver-api/v1/login').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(response.body.code).toBe(109);
    });

    // Test cases for forgot password API
    test('test endpoint /driver-api/v1/forgot-password when any header missing or entered wrong', async () => {
        const response = await request(app).patch('/driver-api/v1/forgot-password').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /driver-api/v1/forgot-password when entered invalid email format', async () => {
        let sendData = { email: 'username@gmail' };
        const response = await request(app).patch('/driver-api/v1/forgot-password').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /driver-api/v1/forgot-password when email is entered wrong or account doesnt exist', async () => {
        let sendData = { email: `a${normalDriverDetail.email}` };
        const response = await request(app).patch('/driver-api/v1/forgot-password').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(response.body.code).toBe(107);
    }, 6000);

});