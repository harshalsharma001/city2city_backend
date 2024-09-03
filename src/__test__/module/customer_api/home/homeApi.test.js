import app from "~/index";
import request from 'supertest';
import path from "path";
import BaseModel from "~/models/BaseModel";
import { LocalStorage } from "node-localstorage";

const fs = require('fs'),
   container = require('~/dependency'),
   commonHelpers = container.resolve("commonHelpers");

var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
   apiHeader = JSON.parse(localStorage.getItem('apiHeader'));

describe('Customer home api test cases', () => {

   // Test cases for rating list API
   test('test endpoint /customer-api/v1/rating-list when any header missing or entered wrong', async () => {
      const response = await request(app).get('/customer-api/v1/rating-list').set({}); // set header send body data 
      expect(response.body.code).toBe(100);
   });

   test('test endpoint /customer-api/v1/rating-list for test success response', async () => {
      const response = await request(app).get(`/customer-api/v1/rating-list`).set(apiHeader)
      expect(response.body.code).toBe(200);
      expect(response.body).toHaveProperty('data');
   });

});