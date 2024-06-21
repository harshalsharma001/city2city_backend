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
   masterData = JSON.parse(localStorage.getItem('masterData'))

describe('Master api test cases', () => {

   // Test cases for vehicle info list API
   test('test endpoint /customer-api/v1/vehicle-info-list when any header missing or entered wrong', async () => {
      const response = await request(app).get('/customer-api/v1/vehicle-info-list'); // set header send body data 
      console.log("response customer side", response.body);
      expect(response.body.code).toBe(100);
   });

   test('test endpoint /customer-api/v1/vehicle-info-list for test success response', async () => {
      const response = await request(app).get(`/customer-api/v1/vehicle-info-list`).set(apiHeader)
      expect(response.body.code).toBe(200);
      expect(response.body).toHaveProperty('data');
   });

   // Test cases for category list API
   test('test endpoint /customer-api/v1/category-list when any header missing or entered wrong', async () => {
      const response = await request(app).get('/customer-api/v1/category-list').set({}); // set header send body data 
      expect(response.body.code).toBe(100);
   });

   test('test endpoint /customer-api/v1/category-list for test success response', async () => {
      const response = await request(app).get(`/customer-api/v1/category-list`).set(apiHeader)
      expect(response.body.code).toBe(200);
      expect(response.body).toHaveProperty('data');
   });

   // Test cases for fetch tutorial API
   test('test endpoint /customer-api/v1/fetch-tutorial when any header missing or entered wrong', async () => {
      const response = await request(app).get('/customer-api/v1/fetch-tutorial').set({}); // set header send body data 
      expect(response.body.code).toBe(100);
   });

   test('test endpoint /customer-api/v1/fetch-tutorial for test success response', async () => {
      const response = await request(app).get(`/customer-api/v1/fetch-tutorial`).set(apiHeader)
      expect(response.body.code).toBe(200);
      expect(response.body).toHaveProperty('data');
   });

   // Test cases for setting options API
   test('test endpoint /customer-api/v1/setting-options when any header missing or entered wrong', async () => {
      const response = await request(app).get('/customer-api/v1/setting-options').set({}); // set header send body data 
      expect(response.body.code).toBe(100);
   });

   test('test endpoint /customer-api/v1/setting-options when type page but page name is not given', async () => {
      const response = await request(app).get(`/customer-api/v1/setting-options`).set(apiHeader).query({ 'type': 'page' });
      expect(response.body.code).toBe(252);
      expect(response.body).toHaveProperty('data');
   });

   test('test endpoint /customer-api/v1/setting-options for test success response', async () => {
      const response = await request(app).get(`/customer-api/v1/setting-options`).set(apiHeader).query({ 'type': 'page', 'option_name': 'about_us' });
      expect(response.body.code).toBe(200);
      expect(response.body).toHaveProperty('data');
   });

   // Test cases for master data API
   test('test endpoint /customer-api/v1/master-data-list when any header missing or entered wrong', async () => {
      const response = await request(app).get('/customer-api/v1/master-data-list').set({});
      expect(response.body.code).toBe(100);
   });

   test('test endpoint /customer-api/v1/master-data-list for test success response', async () => {
      const data = { ...masterData };
      const response = await request(app).get(`/customer-api/v1/master-data-list`).set(apiHeader)
      expect(response.body.code).toBe(105);
      expect(response.body).toHaveProperty('data');
   });

   test('test endpoint /customer-api/v1/master-data-list for test success response', async () => {
      const data = { ...masterData };
      const response = await request(app).get(`/customer-api/v1/master-data-list?ref_key=${data.refKeys}`).set(apiHeader)
      expect(response.body.code).toBe(200);
      expect(response.body).toHaveProperty('data');
   });

   test('test endpoint /customer-api/v1/master-data-list for test success response for master data list', async () => {
      const data = { ...masterData };
      const response = await request(app).get(`/customer-api/v1/master-data-list?ref_key=${data.refKeys}`).set(apiHeader)
      expect(response.body.code).toBe(200);
      expect(response.body).toHaveProperty('data');
   });

   // Get faq test cases
   test('test endpoint /customer-api/v1/faq-list when any header missing or entered wrong', async () => {
      const response = await request(app).get('/customer-api/v1/faq-list').set({});
      expect(response.body.code).toBe(100);
   });

   test('test endpoint /customer-api/v1/faq-list when faq list displayed successfully', async () => {

      const response = await request(app).get('/customer-api/v1/faq-list').set(apiHeader);
      expect(response.body.code).toBe(200);
   });

});