import app from "~/index";
import request from 'supertest';
import path from "path";
import BaseModel from "~/models/BaseModel";
import { LocalStorage } from "node-localstorage";

const fs = require('fs'),
   container = require('~/dependency'),
   commonHelpers = container.resolve("commonHelpers");

var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
   apiHeader = JSON.parse(localStorage.getItem('apiHeader')),
   normalUserDetail = JSON.parse(localStorage.getItem('userDetails')).normalUserDetail;

describe('Customer notification api test cases', () => {

   test('test endpoint /customer-api/v1/login when enter correct email and login successfully', async () => {
      var data = { ...normalUserDetail }

      let sendData = { signup_type: data.signup_type, email: data.email, password: data.password };

      const response = await request(app).post('/customer-api/v1/login').set(apiHeader).send(sendData),
          resBody = response.body;
      expect(resBody.code).toBe(200);
      apiHeader['access-token'] = response.body.data.token;
        localStorage.setItem('apiHeader', JSON.stringify(apiHeader));
  });

   // Test cases for notification list API
   test('test endpoint /customer-api/v1/notification-list when any header missing or entered wrong', async () => {
      const response = await request(app).get('/customer-api/v1/notification-list'); // set header send body data 
      expect(response.body.code).toBe(100);
   });

   test('test endpoint /customer-api/v1/notification-list for test success response', async () => {
      const response = await request(app).get(`/customer-api/v1/notification-list`).set(apiHeader).query({'page_no':1});
      console.log("customer notification response.body", response.body);
      expect(response.body.code).toBe(200);
      expect(response.body).toHaveProperty('data');
   });
   
   // Test cases for read notification API
   test('test endpoint /customer-api/v1/read-notification when any header missing or entered wrong', async () => {
      const response = await request(app).get('/customer-api/v1/read-notification'); // set header send body data 
      expect(response.body.code).toBe(100);
   });

   test('test endpoint /customer-api/v1/read-notification when invalid notification id given', async () => {
      const response = await request(app).get(`/customer-api/v1/read-notification`).set(apiHeader).query({'notification_id':"mbk5ez"});
      expect(response.body.code).toBe(244);
      expect(response.body).toHaveProperty('data');
   });
   
   // need to check
   // test('test endpoint /customer-api/v1/read-notification for test success response', async () => {
   //    const response = await request(app).get(`/customer-api/v1/read-notification`).set(apiHeader).query({'notification_id':"nel5aK"});
   //    expect(response.body.code).toBe(200);
   //    expect(response.body).toHaveProperty('data');
   // });

});