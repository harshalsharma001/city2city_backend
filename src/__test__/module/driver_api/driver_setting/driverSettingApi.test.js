import app from "~/index";
import request from 'supertest';
import path from "path";
import { LocalStorage } from "node-localstorage";

const fs = require('fs'),
    container = require('~/dependency'),
    BaseModel = container.resolve("BaseModel"),
    tableConstants = container.resolve("tableConstants"),
    commonHelpers = container.resolve("commonHelpers");

var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    apiHeader = JSON.parse(localStorage.getItem('apiHeader')),
    normalDriverDetail = JSON.parse(localStorage.getItem('userDetails')).normalDriverDetail,
    normalDriverDetail1 = JSON.parse(localStorage.getItem('userDetails')).normalDriverDetail1,
    scheduleData = JSON.parse(localStorage.getItem('driverData')).scheduleData,
    support_category_id,
    driver_vehicle_id,
    vehicle_colour_id;

describe('Driver setting api test cases', () => {

    beforeAll(async () => {
        await BaseModel.truncateTable(tableConstants.C2C_USER_VEHICLES);
        await BaseModel.truncateTable(tableConstants.C2C_USER_DOCUMENTS);
        vehicle_colour_id = await BaseModel.fetchFirstObj({ 'data_ref_key': 'colours', 'is_active': 1 }, tableConstants.C2C_MASTER_DATA);

    });
    /*******************************************************************************************/
    // Driver login
    test('test endpoint /driver-api/v1/login when enter correct email and login successfully', async () => {
        var data = { ...normalDriverDetail }
        let sendData = { signup_type: data.signup_type, email: data.email, password: data.password };

        const response = await request(app).post('/driver-api/v1/login').set(apiHeader).send(sendData);
        expect(response.body.code).toBe(200);
        apiHeader['access-token'] = response.body.data.token;
        localStorage.setItem('apiHeader', JSON.stringify(apiHeader));
    });
    /*******************************************************************************************/
    // location test cases
    test('test endpoint /driver-api/v1/location when any header missing or entered wrong', async () => {
        const response = await request(app).post('/driver-api/v1/location').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /driver-api/v1/location when try without any field values', async () => {
        let sendData = {};
        const response = await request(app).post('/driver-api/v1/location').set(apiHeader).send(sendData);
        expect(response.body.code).toBe(105);
    });


    test('test endpoint /driver-api/v1/location when location added successfully', async () => {
        var data = {
            location: 'Vijay Nagar',
            latitude: '22.7196',
            longitude: '75.8577'
        }
        const response = await request(app).post('/driver-api/v1/location').set(apiHeader).send(data);
        expect(response.body.code).toBe(200);
    });
    /*******************************************************************************************/
    // Document test cases
    test('test endpoint /driver-api/v1/document when document added successfully', async () => {
        var data = {
            document_type: 'driving_lincence',
            expiry_date: '2024-05-06'
        };

        const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));
        const response = await request(app).post('/driver-api/v1/document').set(apiHeader).field(data).attach('document_file', imageBuffer1, 'test_image.png');

        expect(response.body.code).toBe(200);
    }, 10000);

    test('test endpoint /driver-api/v1/document when document added successfully', async () => {
        var data = {
            document_type: 'goods_in_transit_insurance',
            expiry_date: '2024-05-06'
        };

        const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));
        const response = await request(app).post('/driver-api/v1/document').set(apiHeader).field(data).attach('document_file', imageBuffer1, 'test_image.png');

        expect(response.body.code).toBe(200);
    }, 10000);

    test('test endpoint /driver-api/v1/document when document added successfully', async () => {
        var data = {
            document_type: 'hire_reward_insurance',
            expiry_date: '2024-05-06'
        };

        const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));
        const response = await request(app).post('/driver-api/v1/document').set(apiHeader).field(data).attach('document_file', imageBuffer1, 'test_image.png');

        expect(response.body.code).toBe(200);
    }, 10000);

    test('test endpoint /driver-api/v1/document when document added successfully', async () => {
        var data = {
            document_type: 'public_liability_insurance',
            expiry_date: '2024-05-06'
        };

        const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));
        const response = await request(app).post('/driver-api/v1/document').set(apiHeader).field(data).attach('document_file', imageBuffer1, 'test_image.png');

        expect(response.body.code).toBe(200);
    }, 10000);

    test('test endpoint /driver-api/v1/document when any header missing or entered wrong', async () => {
        const response = await request(app).post('/driver-api/v1/document').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /driver-api/v1/document when try without any field values', async () => {
        let sendData = {};
        const response = await request(app).post('/driver-api/v1/document').set(apiHeader).send(sendData);
        expect(response.body.code).toBe(105);
    });


    test('test endpoint /driver-api/v1/document when image not given', async () => {
        var data = {
            document_type: 'driving_lincence',
            expiry_date: '2030-05-06'
        };

        const response = await request(app).post('/driver-api/v1/document').set(apiHeader).field(data);
        expect(response.body.code).toBe(171);
    });

    test('test endpoint /driver-api/v1/document when invalid extension', async () => {
        var data = {
            document_type: 'driving_lincence',
            expiry_date: '2024-05-06'
        };

        const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_video.mp4'));
        const response = await request(app).post('/driver-api/v1/document').set(apiHeader).field(data).attach('document_file', imageBuffer1, 'test_video.mp4');

        expect(response.body.code).toBe(173);
    });

    test('test endpoint /driver-api/v1/document when document type is invalid', async () => {
        var data = {
            document_type: 'driving_lincence_invalid',
            expiry_date: '2024-05-06'
        };

        const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));
        const response = await request(app).post('/driver-api/v1/document').set(apiHeader).field(data).attach('document_file', imageBuffer1, 'test_image.png');

        expect(response.body.code).toBe(174);
    });

    test('test endpoint /driver-api/v1/document when document updated successfully', async () => {
        var data = {
            document_type: 'driving_lincence',
            expiry_date: '2024-05-06'
        };

        const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));
        const response = await request(app).post('/driver-api/v1/document').set(apiHeader).field(data).attach('document_file', imageBuffer1, 'test_image.png');

        expect(response.body.code).toBe(200);
    }, 10000);
    /*******************************************************************************************/
    // Document list
    test('test endpoint /driver-api/v1/document when any header missing or entered wrong', async () => {
        const response = await request(app).get('/driver-api/v1/document').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /driver-api/v1/document for test success response', async () => {

        const response = await request(app).get(`/driver-api/v1/document`).set(apiHeader);

        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty('data');
    });
    /*******************************************************************************************/
    // Support category list
    test('test endpoint /driver-api/v1/support-category-list when any header missing or entered wrong', async () => {
        const response = await request(app).get('/driver-api/v1/support-category-list').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /driver-api/v1/support-category-list for test success response', async () => {

        const response = await request(app).get(`/driver-api/v1/support-category-list`).set(apiHeader).query({ 'parent_id': 'lejRej', is_level: 'false' });
        support_category_id = response.body.data[0].id
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty('data');
    });

    /*******************************************************************************************/
    // Save contact support test cases
    test('test endpoint /driver-api/v1/save-contact-support when any header missing or entered wrong', async () => {
        const response = await request(app).post('/driver-api/v1/save-contact-support').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /driver-api/v1/save-contact-support when try without any field values', async () => {
        let sendData = {};
        const response = await request(app).post('/driver-api/v1/save-contact-support').set(apiHeader).send(sendData);
        expect(response.body.code).toBe(105);
    });


    test('test endpoint /driver-api/v1/save-contact-support when category id given', async () => {
        var data = {
            support_category_id: '123456',
            description: 'Test description'
        };

        const response = await request(app).post('/driver-api/v1/save-contact-support').set(apiHeader).field(data);
        expect(response.body.code).toBe(148);
    });

    test('test endpoint /driver-api/v1/save-contact-support when document updated successfully', async () => {
        var data = {
            support_category_id: support_category_id,
            description: 'Test description'
        };

        const response = await request(app).post('/driver-api/v1/save-contact-support').set(apiHeader).send(data);

        expect(response.body.code).toBe(200);
    }, 9000);
    /*******************************************************************************************/
    // Save schedule test cases
    test('test endpoint /driver-api/v1/save-schedule when any header missing or entered wrong', async () => {
        const response = await request(app).post('/driver-api/v1/save-schedule').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /driver-api/v1/save-schedule when try without any field values', async () => {
        let sendData = {};
        const response = await request(app).post('/driver-api/v1/save-schedule').set(apiHeader).send(sendData);
        expect(response.body.code).toBe(105);
    });


    // test('test endpoint /driver-api/v1/save-schedule when json format is wrong given', async () => {
    //     var data = {
    //         availability_json: [
    //             {
    //                 "days": "monday",
    //                 "is_available": "1",
    //                 "time_slots": [
    //                     {
    //                         "start_time": "09:00:00",
    //                         "end_time": "10:30:00"
    //                     },
    //                     {
    //                         "start_time": "13:00:00",
    //                         "end_time": "14:30:00"
    //                     }
    //                 ]
    //             },
    //             {
    //                 "days": "tuesday",
    //                 "is_available": "1",
    //                 "time_slots": [
    //                     {
    //                         "start_time": "09:00:00",
    //                         "end_time": "11:30:00"
    //                     },
    //                     {
    //                         "start_time": "14:00:00",
    //                         "end_time": "15:30:00"
    //                     }
    //                 ]
    //             },
    //             {
    //                 "days": "wednesday",
    //                 "is_available": "0",
    //                 "time_slots": []
    //             },
    //             {
    //                 "days": "thursday",
    //                 "is_available": "1",
    //                 "time_slots": [
    //                     {
    //                         "start_time": "09:00:00",
    //                         "end_time": "11:30:00"
    //                     },
    //                     {
    //                         "start_time": "12:00:00",
    //                         "end_time": "14:30:00"
    //                     }
    //                 ]
    //             },
    //             {
    //                 "days": "friday",
    //                 "is_available": "1",
    //                 "time_slots": [
    //                     {
    //                         "start_time": "09:00:00",
    //                         "end_time": "11:30:00"
    //                     },
    //                     {
    //                         "start_time": "12:00:00",
    //                         "end_time": "14:30:00"
    //                     }
    //                 ]
    //             },
    //             {
    //                 "days": "saturday",
    //                 "is_available": "1",
    //                 "time_slots": [
    //                     {
    //                         "start_time": "09:00:00",
    //                         "end_time": "11:30:00"
    //                     },
    //                     {
    //                         "start_time": "12:00:00",
    //                         "end_time": "14:30:00"
    //                     }
    //                 ]
    //             },
    //             {
    //                 "days": 'sunday',
    //                 "time_slots": [
    //                     {
    //                         "start_time": "09:00:00",
    //                         "end_time": "11:30:00"
    //                     },
    //                     {
    //                         "start_time": "12:00:00",
    //                         "end_time": "14:30:00"
    //                     }
    //                 ],
    //                 "is_available": "1"
    //             }
    //         ]
    //     };
    //     const response = await request(app).post('/driver-api/v1/save-schedule').set(apiHeader).field(data);
    //     expect(response.body.code).toBe(160);
    // });

    // test('test endpoint /driver-api/v1/save-schedule when same day entry repeat', async () => {

    //     var data = {
    //         availability_json: [
    //             {
    //                 "days": "tuesday",
    //                 "is_available": "1",
    //                 "time_slots": [
    //                     {
    //                         "start_time": "09:00:00",
    //                         "end_time": "10:30:00"
    //                     },
    //                     {
    //                         "start_time": "13:00:00",
    //                         "end_time": "14:30:00"
    //                     }
    //                 ]
    //             },
    //             {
    //                 "days": "tuesday",
    //                 "is_available": "1",
    //                 "time_slots": [
    //                     {
    //                         "start_time": "09:00:00",
    //                         "end_time": "11:30:00"
    //                     },
    //                     {
    //                         "start_time": "14:00:00",
    //                         "end_time": "15:30:00"
    //                     }
    //                 ]
    //             },
    //             {
    //                 "days": "wednesday",
    //                 "is_available": "0",
    //                 "time_slots": []
    //             },
    //             {
    //                 "days": "thursday",
    //                 "is_available": "1",
    //                 "time_slots": [
    //                     {
    //                         "start_time": "09:00:00",
    //                         "end_time": "11:30:00"
    //                     },
    //                     {
    //                         "start_time": "12:00:00",
    //                         "end_time": "14:30:00"
    //                     }
    //                 ]
    //             },
    //             {
    //                 "days": "friday",
    //                 "is_available": "1",
    //                 "time_slots": [
    //                     {
    //                         "start_time": "09:00:00",
    //                         "end_time": "11:30:00"
    //                     },
    //                     {
    //                         "start_time": "12:00:00",
    //                         "end_time": "14:30:00"
    //                     }
    //                 ]
    //             },
    //             {
    //                 "days": "saturday",
    //                 "is_available": "1",
    //                 "time_slots": [
    //                     {
    //                         "start_time": "09:00:00",
    //                         "end_time": "11:30:00"
    //                     },
    //                     {
    //                         "start_time": "12:00:00",
    //                         "end_time": "14:30:00"
    //                     }
    //                 ]
    //             },
    //             {
    //                 "days": "sunday",
    //                 "time_slots": [
    //                     {
    //                         "start_time": "09:00:00",
    //                         "end_time": "11:30:00"
    //                     },
    //                     {
    //                         "start_time": "12:00:00",
    //                         "end_time": "14:30:00"
    //                     }
    //                 ],
    //                 "is_available": "1"
    //             }
    //         ]
    //     };

    //     const response = await request(app).post('/driver-api/v1/save-schedule').set(apiHeader).field(data);
    //     expect(response.body.code).toBe(164);
    // });

    // test('test endpoint /driver-api/v1/save-schedule when start time is greater than end time', async () => {
    //     var data = {
    //         availability_json: [
    //             {
    //                 "days": "monday",
    //                 "is_available": "1",
    //                 "time_slots": [
    //                     {
    //                         "start_time": "11:00:00",
    //                         "end_time": "10:30:00"
    //                     },
    //                     {
    //                         "start_time": "13:00:00",
    //                         "end_time": "14:30:00"
    //                     }
    //                 ]
    //             },
    //             {
    //                 "days": "tuesday",
    //                 "is_available": "1",
    //                 "time_slots": [
    //                     {
    //                         "start_time": "09:00:00",
    //                         "end_time": "11:30:00"
    //                     },
    //                     {
    //                         "start_time": "14:00:00",
    //                         "end_time": "15:30:00"
    //                     }
    //                 ]
    //             },
    //             {
    //                 "days": "wednesday",
    //                 "is_available": "0",
    //                 "time_slots": []
    //             },
    //             {
    //                 "days": "thursday",
    //                 "is_available": "1",
    //                 "time_slots": [
    //                     {
    //                         "start_time": "09:00:00",
    //                         "end_time": "11:30:00"
    //                     },
    //                     {
    //                         "start_time": "12:00:00",
    //                         "end_time": "14:30:00"
    //                     }
    //                 ]
    //             },
    //             {
    //                 "days": "friday",
    //                 "is_available": "1",
    //                 "time_slots": [
    //                     {
    //                         "start_time": "09:00:00",
    //                         "end_time": "11:30:00"
    //                     },
    //                     {
    //                         "start_time": "12:00:00",
    //                         "end_time": "14:30:00"
    //                     }
    //                 ]
    //             },
    //             {
    //                 "days": "saturday",
    //                 "is_available": "1",
    //                 "time_slots": [
    //                     {
    //                         "start_time": "09:00:00",
    //                         "end_time": "11:30:00"
    //                     },
    //                     {
    //                         "start_time": "12:00:00",
    //                         "end_time": "14:30:00"
    //                     }
    //                 ]
    //             },
    //             {
    //                 "days": "sunday",
    //                 "time_slots": [
    //                     {
    //                         "start_time": "09:00:00",
    //                         "end_time": "11:30:00"
    //                     },
    //                     {
    //                         "start_time": "12:00:00",
    //                         "end_time": "14:30:00"
    //                     }
    //                 ],
    //                 "is_available": "1"
    //             }
    //         ]
    //     };
    //     const response = await request(app).post('/driver-api/v1/save-schedule').set(apiHeader).field(data);
    //     expect(response.body.code).toBe(190);
    // });

    // test('test endpoint /driver-api/v1/save-schedule when next slot start time is greater than current slot end time (for same day)', async () => {

    //     var data = {
    //         availability_json: [
    //             {
    //                 "days": "monday",
    //                 "is_available": "1",
    //                 "time_slots": [
    //                     {
    //                         "start_time": "09:00:00",
    //                         "end_time": "10:30:00"
    //                     },
    //                     {
    //                         "start_time": "10:00:00",
    //                         "end_time": "14:30:00"
    //                     }
    //                 ]
    //             },
    //             {
    //                 "days": "tuesday",
    //                 "is_available": "1",
    //                 "time_slots": [
    //                     {
    //                         "start_time": "09:00:00",
    //                         "end_time": "11:30:00"
    //                     },
    //                     {
    //                         "start_time": "14:00:00",
    //                         "end_time": "15:30:00"
    //                     }
    //                 ]
    //             },
    //             {
    //                 "days": "wednesday",
    //                 "is_available": "0",
    //                 "time_slots": []
    //             },
    //             {
    //                 "days": "thursday",
    //                 "is_available": "1",
    //                 "time_slots": [
    //                     {
    //                         "start_time": "09:00:00",
    //                         "end_time": "11:30:00"
    //                     },
    //                     {
    //                         "start_time": "12:00:00",
    //                         "end_time": "14:30:00"
    //                     }
    //                 ]
    //             },
    //             {
    //                 "days": "friday",
    //                 "is_available": "1",
    //                 "time_slots": [
    //                     {
    //                         "start_time": "09:00:00",
    //                         "end_time": "11:30:00"
    //                     },
    //                     {
    //                         "start_time": "12:00:00",
    //                         "end_time": "14:30:00"
    //                     }
    //                 ]
    //             },
    //             {
    //                 "days": "saturday",
    //                 "is_available": "1",
    //                 "time_slots": [
    //                     {
    //                         "start_time": "09:00:00",
    //                         "end_time": "11:30:00"
    //                     },
    //                     {
    //                         "start_time": "12:00:00",
    //                         "end_time": "14:30:00"
    //                     }
    //                 ]
    //             },
    //             {
    //                 "days": "sunday",
    //                 "time_slots": [
    //                     {
    //                         "start_time": "09:00:00",
    //                         "end_time": "11:30:00"
    //                     },
    //                     {
    //                         "start_time": "12:00:00",
    //                         "end_time": "14:30:00"
    //                     }
    //                 ],
    //                 "is_available": "1"
    //             }
    //         ]
    //     };
    //     const response = await request(app).post('/driver-api/v1/save-schedule').set(apiHeader).field(data);
    //     expect(response.body.code).toBe(161);
    // });

    test('test endpoint /driver-api/v1/save-schedule when document updated successfully', async () => {
        var data = {
            availability_json: [
                {
                    "days": "monday",
                    "is_available": "1",
                    "time_slots": [
                        {
                            "start_time": "09:00:00",
                            "end_time": "10:30:00"
                        },
                        {
                            "start_time": "13:00:00",
                            "end_time": "14:30:00"
                        }
                    ]
                },
                {
                    "days": "tuesday",
                    "is_available": "1",
                    "time_slots": [
                        {
                            "start_time": "09:00:00",
                            "end_time": "11:30:00"
                        },
                        {
                            "start_time": "14:00:00",
                            "end_time": "15:30:00"
                        }
                    ]
                },
                {
                    "days": "wednesday",
                    "is_available": "0",
                    "time_slots": []
                },
                {
                    "days": "thursday",
                    "is_available": "1",
                    "time_slots": [
                        {
                            "start_time": "09:00:00",
                            "end_time": "11:30:00"
                        },
                        {
                            "start_time": "12:00:00",
                            "end_time": "14:30:00"
                        }
                    ]
                },
                {
                    "days": "friday",
                    "is_available": "1",
                    "time_slots": [
                        {
                            "start_time": "09:00:00",
                            "end_time": "11:30:00"
                        },
                        {
                            "start_time": "12:00:00",
                            "end_time": "14:30:00"
                        }
                    ]
                },
                {
                    "days": "saturday",
                    "is_available": "1",
                    "time_slots": [
                        {
                            "start_time": "09:00:00",
                            "end_time": "11:30:00"
                        },
                        {
                            "start_time": "12:00:00",
                            "end_time": "14:30:00"
                        }
                    ]
                },
                {
                    "days": "sunday",
                    "time_slots": [
                        {
                            "start_time": "09:00:00",
                            "end_time": "11:30:00"
                        },
                        {
                            "start_time": "12:00:00",
                            "end_time": "14:30:00"
                        }
                    ],
                    "is_available": "1"
                }
            ]
        };

        const response = await request(app).post('/driver-api/v1/save-schedule').set(apiHeader).send(data);

        expect(response.body.code).toBe(200);
    }, 9000);
    /*******************************************************************************************/
    // Schedule list
    test('test endpoint /driver-api/v1/schedule-list when any header missing or entered wrong', async () => {
        const response = await request(app).get('/driver-api/v1/schedule-list').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /driver-api/v1/schedule-list for test success response', async () => {

        const response = await request(app).get(`/driver-api/v1/schedule-list`).set(apiHeader);

        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty('data');
    });

    /*******************************************************************************************/
    // Service test cases
    test('test endpoint /driver-api/v1/vehicle when any header missing or entered wrong', async () => {
        const response = await request(app).post('/driver-api/v1/vehicle').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /driver-api/v1/vehicle when try without any field values', async () => {
        let sendData = {};
        const response = await request(app).post('/driver-api/v1/vehicle').set(apiHeader).send(sendData);
        expect(response.body.code).toBe(105);
    });


    test('test endpoint /driver-api/v1/vehicle when success', async () => {
        var data = {
            driver_vehicle_id: "",
            licence_plate_number: "MP09HH12",
            vehicle_type_id: "mbk5ez",
            vehicle_colour_id: await commonHelpers.encrypt(vehicle_colour_id.id),
            vehicle_description: "test vehicle description",
            vehicle_year: "2004",
        };
        const response = await request(app).post('/driver-api/v1/vehicle').set(apiHeader).send(data);
        expect(response.body.code).toBe(124);
    });

    test('test endpoint /driver-api/v1/vehicle when invalid vehicle id', async () => {
        var data = {
            driver_vehicle_id: "",
            licence_plate_number: "MP09HH12",
            vehicle_type_id: "mbkj5ez",
            vehicle_colour_id: await commonHelpers.encrypt(vehicle_colour_id.id),
            vehicle_description: "test vehicle description",
            vehicle_year: "2004",
        };
        const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));
        const response = await request(app).post('/driver-api/v1/vehicle').set(apiHeader).field(data).attach('vehicle_image', imageBuffer1, 'test_image.png');
        expect(response.body.code).toBe(131);
    });

    test('test endpoint /driver-api/v1/vehicle when invalid color id', async () => {
        var data = {
            driver_vehicle_id: "",
            licence_plate_number: "MP09HH12",
            vehicle_type_id: "mbk5ez",
            vehicle_colour_id: "lejkjRej",
            vehicle_description: "test vehicle description",
            vehicle_year: "2004",
        };
        const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));
        const response = await request(app).post('/driver-api/v1/vehicle').set(apiHeader).field(data).attach('vehicle_image', imageBuffer1, 'test_image.png');
        expect(response.body.code).toBe(132);
    });

    test('test endpoint /driver-api/v1/vehicle when success', async () => {
        var data = {
            driver_vehicle_id: "",
            licence_plate_number: "MP09HH12",
            vehicle_type_id: "mbk5ez",
            vehicle_colour_id: await commonHelpers.encrypt(vehicle_colour_id.id),
            vehicle_description: "test vehicle description",
            vehicle_year: "2004",
        };
        const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));
        const response = await request(app).post('/driver-api/v1/vehicle').set(apiHeader).field(data).attach('vehicle_image', imageBuffer1, 'test_image.png');
        expect(response.body.code).toBe(200);
    }, 8000);

    test('test endpoint /driver-api/v1/vehicle when licence number already used', async () => {
        var data = {
            driver_vehicle_id: "",
            licence_plate_number: "MP09HH12",
            vehicle_type_id: "mbk5ez",
            vehicle_colour_id: await commonHelpers.encrypt(vehicle_colour_id.id),
            vehicle_description: "test vehicle description",
            vehicle_year: "2004",
        };
        const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));
        const response = await request(app).post('/driver-api/v1/vehicle').set(apiHeader).field(data).attach('vehicle_image', imageBuffer1, 'test_image.png');
        expect(response.body.code).toBe(167);
    }, 8000);
    /*******************************************************************************************/
    // Save price test cases
    test('test endpoint /driver-api/v1/save-price when any header missing or entered wrong', async () => {
        const response = await request(app).post('/driver-api/v1/save-price').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /driver-api/v1/save-price when try without any field values', async () => {
        let sendData = {};
        const response = await request(app).post('/driver-api/v1/save-price').set(apiHeader).send(sendData);
        expect(response.body.code).toBe(105);
    });


    test('test endpoint /driver-api/v1/save-price when success', async () => {
        var data = {
            price_setting: [
                {
                    "price_type": "miles_before_running_mileage",
                    "price_value": "5"
                },
                {
                    "price_type": "arrvival_running_milleage",
                    "price_value": "6.5"
                },
                {
                    "price_type": "milleage",
                    "price_value": "5.5"
                },
                {
                    "price_type": "out_of_hours_charge",
                    "price_value": "2.5"
                },
                {
                    "price_type": "stoppage",
                    "price_value": "3"
                },
                {
                    "price_type": "no_help_required",
                    "price_value": "5.5"
                },
                {
                    "price_type": "driver_assistance",
                    "price_value": "4.5"
                },
                {
                    "price_type": "driver_helper",
                    "price_value": "4.5"
                },
                {
                    "price_type": "driver_2_helper",
                    "price_value": "0"
                },
                {
                    "price_type": "stair_charge",
                    "price_value": "5"
                },
                {
                    "price_type": "packing_price",
                    "price_value": "4"
                }
            ],
            vehicle_type_id: "mbk5ez"
        };

        const response = await request(app).post('/driver-api/v1/save-price').set(apiHeader).send(data);
        expect(response.body.code).toBe(200);
    });
    /*******************************************************************************************/
    // Service test cases
    test('test endpoint /driver-api/v1/service when any header missing or entered wrong', async () => {
        const response = await request(app).post('/driver-api/v1/service').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /driver-api/v1/service when try without any field values', async () => {
        let sendData = {};
        const response = await request(app).post('/driver-api/v1/service').set(apiHeader).send(sendData);
        expect(response.body.code).toBe(105);
    });


    test('test endpoint /driver-api/v1/service when success', async () => {
        let cat_id = await BaseModel.fetchAll(tableConstants.C2C_CATEGORIES);

        var data = { category_ids: await commonHelpers.encrypt(cat_id[0].id) };

        const response = await request(app).post('/driver-api/v1/service').set(apiHeader).send(data);
        expect(response.body.code).toBe(200);
    }, 8000);
    /*******************************************************************************************/
    // Service list
    test('test endpoint /driver-api/v1/service when any header missing or entered wrong', async () => {
        const response = await request(app).get('/driver-api/v1/service').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /driver-api/v1/service for test success response', async () => {

        const response = await request(app).get(`/driver-api/v1/service`).set(apiHeader);

        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty('data');
    });

    /*******************************************************************************************/
    test('test endpoint /driver-api/v1/update-driver-service-status for failed', async () => {

        const response = await request(app).put(`/driver-api/v1/update-driver-service-status`).set({});

        expect(response.body.code).toBe(100);
    });

    test('test endpoint /driver-api/v1/update-driver-service-status When status type is wrong', async () => {

        const response = await request(app).put(`/driver-api/v1/update-driver-service-status`).set(apiHeader).query({ 'status_type': 'driver_helper1' });

        expect(response.body.code).toBe(266);
    });

    test('test endpoint /driver-api/v1/update-driver-service-status for test success response', async () => {

        const response = await request(app).put(`/driver-api/v1/update-driver-service-status`).set(apiHeader).query({ 'status_type': 'driver_helper' });

        expect(response.body.code).toBe(200);
    });

    test('test endpoint /driver-api/v1/service for test success response for other service', async () => {

        const response = await request(app).get(`/driver-api/v1/service`).set(apiHeader).query({ 'other_service': true });

        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty('data');
    });

    /*******************************************************************************************/
    // Vehicle list
    test('test endpoint /driver-api/v1/vehicle when any header missing or entered wrong', async () => {
        const response = await request(app).get('/driver-api/v1/vehicle').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /driver-api/v1/vehicle for test success response', async () => {

        const response = await request(app).get(`/driver-api/v1/vehicle`).set(apiHeader);
        driver_vehicle_id = response.body.data.vehicleList[0].id;
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty('data');
    });
    /*******************************************************************************************/
    // Vehicle detail
    test('test endpoint /driver-api/v1/vehicle-detail when any header missing or entered wrong', async () => {
        const response = await request(app).get('/driver-api/v1/vehicle-detail').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /driver-api/v1/vehicle-detail when wrong vehicle id is given', async () => {

        const response = await request(app).get(`/driver-api/v1/vehicle-detail`).set(apiHeader).query({ vehicle_id: "123456" });
        expect(response.body.code).toBe(131);
        expect(response.body).toHaveProperty('data');
    });

    test('test endpoint /driver-api/v1/vehicle-detail for test success response', async () => {

        const response = await request(app).get(`/driver-api/v1/vehicle-detail`).set(apiHeader).query({ vehicle_id: driver_vehicle_id });
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty('data');
    });

    // Bank detail
    test('test endpoint /driver-api/v1/fetch-bank-info when any header missing or entered wrong', async () => {
        const response = await request(app).get('/driver-api/v1/fetch-bank-info').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /driver-api/v1/fetch-bank-info for test success response', async () => {

        const response = await request(app).get(`/driver-api/v1/fetch-bank-info`).set(apiHeader).query({ vehicle_id: driver_vehicle_id });
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty('data');
    });

    // Update bank detail
    test('test endpoint /driver-api/v1/update-bank-info when any header missing or entered wrong', async () => {
        const response = await request(app).patch('/driver-api/v1/update-bank-info').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /driver-api/v1/update-bank-info for test success response', async () => {

        const response = await request(app).patch(`/driver-api/v1/update-bank-info`).set(apiHeader).send({
            'bank_name': 'ABX',
            'bank_account_no': '242342432423',
            'sort_code': 'ABX123'
        });
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty('data');
    });


    /*******************************************************************************************/
    // Price setting list
    test('test endpoint /driver-api/v1/price-setting-list when any header missing or entered wrong', async () => {
        const response = await request(app).get('/driver-api/v1/price-setting-list').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /driver-api/v1/price-setting-list for test success response', async () => {

        const response = await request(app).get(`/driver-api/v1/price-setting-list`).set(apiHeader);

        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty('data');
    });
    /*******************************************************************************************/
    // Radius test cases
    test('test endpoint /driver-api/v1/radius when any header missing or entered wrong', async () => {
        const response = await request(app).put('/driver-api/v1/radius').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /driver-api/v1/radius when try without any field values', async () => {
        let sendData = {};
        const response = await request(app).put('/driver-api/v1/radius').set(apiHeader).send(sendData);
        expect(response.body.code).toBe(105);
    });


    test('test endpoint /driver-api/v1/radius when success', async () => {
        var data = { radius: "80.35" };

        const response = await request(app).put('/driver-api/v1/radius').set(apiHeader).send(data);
        expect(response.body.code).toBe(200);
    });
    /*******************************************************************************************/
    // Get radius
    test('test endpoint /driver-api/v1/radius when any header missing or entered wrong', async () => {
        const response = await request(app).get('/driver-api/v1/radius').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /driver-api/v1/radius for test success response', async () => {

        const response = await request(app).get(`/driver-api/v1/radius`).set(apiHeader);

        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty('data');
    });
    /*******************************************************************************************/
    // Profile test cases
    test('test endpoint /driver-api/v1/profile when any header missing or entered wrong', async () => {
        const response = await request(app).put('/driver-api/v1/profile').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /driver-api/v1/profile when try without any field values', async () => {
        let sendData = {};
        const response = await request(app).put('/driver-api/v1/profile').set(apiHeader).send(sendData);
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /driver-api/v1/profile email already exists', async () => {
        var data = {
            first_name: "Anurag",
            last_name: "dwivedi",
            dial_code: "+91",
            company_name: "Mindiii",
            email: "mindiii@malinatoe.com",
            phone_number: "9876543210",
            country_code: "IN",
            location: "Pipliyahana indore",
            latitude: "22.7196",
            longitude: "75.8577"
        };
        const imageBuffer1 = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_video.mp4'));
        const response = await request(app).put('/driver-api/v1/profile').set(apiHeader).field(data).attach('profile_image', imageBuffer1, 'test_video.mp4');

        expect(response.body.code).toBe(170);
    });

    test('test endpoint /driver-api/v1/profile when success', async () => {
        var data = {
            first_name: "Anurag",
            last_name: "dwivedi",
            dial_code: "+91",
            company_name: "Mindiii",
            email: "mindiii@malinator.com",
            phone_number: "9876543210",
            country_code: "IN",
            location: "Pipliyahana indore",
            latitude: "22.7196",
            longitude: "75.8577"
        };

        const response = await request(app).put('/driver-api/v1/profile').set(apiHeader).send(data);

        expect(response.body.code).toBe(200);
    });
    /*******************************************************************************************/
    // Get profile
    test('test endpoint /driver-api/v1/profile when any header missing or entered wrong', async () => {
        const response = await request(app).get('/driver-api/v1/profile').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /driver-api/v1/profile for test success response', async () => {

        const response = await request(app).get(`/driver-api/v1/profile`).set(apiHeader);

        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty('data');
    });
    /*******************************************************************************************/
    // Change notification test cases
    test('test endpoint /driver-api/v1/change-notifiaction-status when any header missing or entered wrong', async () => {
        const response = await request(app).put('/driver-api/v1/change-notifiaction-status').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /driver-api/v1/change-notifiaction-status when try without any field values', async () => {
        let sendData = {};
        const response = await request(app).put('/driver-api/v1/change-notifiaction-status').set(apiHeader).send(sendData);
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /driver-api/v1/change-notifiaction-status when success', async () => {
        var data = {
            status: "0"
        };

        const response = await request(app).put('/driver-api/v1/change-notifiaction-status').set(apiHeader).send(data);

        expect(response.body.code).toBe(200);
    });

    test('test endpoint /driver-api/v1/change-notifiaction-status when success', async () => {
        var data = {
            status: "1"
        };

        const response = await request(app).put('/driver-api/v1/change-notifiaction-status').set(apiHeader).send(data);

        expect(response.body.code).toBe(200);
    });
    /*******************************************************************************************/
    // Delete vehicle test cases
    test('test endpoint /driver-api/v1/vehicle/:driver_vehicle_id when any header missing or entered wrong', async () => {
        const response = await request(app).delete('/driver-api/v1/vehicle/:driver_vehicle_id').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /driver-api/v1/vehicle/:driver_vehicle_id when wrong id given', async () => {
        let wrongId = "123456"
        const response = await request(app).delete(`/driver-api/v1/vehicle/${wrongId}`).set(apiHeader);

        expect(response.body.code).toBe(131);
    });

    test('test endpoint /driver-api/v1/vehicle/:driver_vehicle_id when vehicle deleted successfully', async () => {

        const response = await request(app).delete(`/driver-api/v1/vehicle/${driver_vehicle_id}`).set(apiHeader);
        expect(response.body.code).toBe(200);
        await BaseModel.updateObj({ 'is_deleted': 0 }, { 'user_id': 4 }, tableConstants.C2C_USER_VEHICLES)
    });

    /*******************************************************************************************/

    // Test cases notification list API
    test('test endpoint /driver-api/v1/notification-list when any header missing or entered wrong', async () => {
        const response = await request(app).get('/driver-api/v1/notification-list').set({}); // set header send body data 
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /driver-api/v1/notification-list for test success response', async () => {
        const response = await request(app).get(`/driver-api/v1/notification-list`).set(apiHeader).query({ 'page_no': 1 });
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty('data');
    });


    test('test endpoint /driver-api/v1/read-notification when any header missing or entered wrong', async () => {
        const response = await request(app).get('/driver-api/v1/read-notification').set({}); // set header send body data 
        expect(response.body.code).toBe(100);
    });

    // Need to check
    // test('test endpoint /driver-api/v1/read-notification for test success response', async () => {
    //     const response = await request(app).get(`/driver-api/v1/read-notification`).set(apiHeader).query({ 'notification_id': 'vbmOeY' })
    //     expect(response.body.code).toBe(200);
    //     expect(response.body).toHaveProperty('data');
    // });
    /*******************************************************************************************/
    // Change password test cases
    test('test endpoint /driver-api/v1/change-password when any header missing or entered wrong', async () => {
        const response = await request(app).put('/driver-api/v1/change-password').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /driver-api/v1/change-password when try without any field values', async () => {
        let sendData = {};
        const response = await request(app).put('/driver-api/v1/change-password').set(apiHeader).send(sendData);
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /driver-api/v1/change-password when old password not match', async () => {
        var data = { ...normalDriverDetail }

        var sendData = {
            old_password: "jhghA@#123",
            new_password: data.password,
            conf_password: data.password
        };

        const response = await request(app).put('/driver-api/v1/change-password').set(apiHeader).send(sendData);

        expect(response.body.code).toBe(115);
    });

    test('test endpoint /driver-api/v1/change-password when new and confirm password not match', async () => {
        var data = { ...normalDriverDetail }

        var sendData = {
            old_password: data.password,
            new_password: `${data.password} + 1`,
            conf_password: data.password
        };

        const response = await request(app).put('/driver-api/v1/change-password').set(apiHeader).send(sendData);

        expect(response.body.code).toBe(175);
    });

    test('test endpoint /driver-api/v1/change-password when success', async () => {
        var data = { ...normalDriverDetail }

        var sendData = {
            old_password: data.password,
            new_password: data.password,
            conf_password: data.password
        };

        const response = await request(app).put('/driver-api/v1/change-password').set(apiHeader).send(sendData);

        expect(response.body.code).toBe(200);
    });
    /*******************************************************************************************/
    // Logout test cases
    test('test endpoint /driver-api/v1/logout-account when any header missing or entered wrong', async () => {
        const response = await request(app).put('/driver-api/v1/logout-account').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /driver-api/v1/logout-account when success', async () => {

        const response = await request(app).put('/driver-api/v1/logout-account').set(apiHeader);

        expect(response.body.code).toBe(200);
    });
    /*******************************************************************************************/
    // Driver login
    test('test endpoint /driver-api/v1/login when enter correct email and login successfully', async () => {
        var data = { ...normalDriverDetail1 };
        let sendData = { signup_type: data.signup_type, email: data.email, password: data.password };

        const response = await request(app).post('/driver-api/v1/login').set(apiHeader).send(sendData);
        expect(response.body.code).toBe(200);
        apiHeader['access-token'] = response.body.data.token;
        localStorage.setItem('apiHeader', JSON.stringify(apiHeader));
    });
    /*******************************************************************************************/
    // Delete driver test cases
    test('test endpoint /driver-api/v1/delete-account when any header missing or entered wrong', async () => {
        const response = await request(app).delete('/driver-api/v1/delete-account').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /driver-api/v1/delete-account when vehicle deleted successfully', async () => {

        const response = await request(app).delete(`/driver-api/v1/delete-account`).set(apiHeader);
        expect(response.body.code).toBe(200);
    });
    /*******************************************************************************************/
});