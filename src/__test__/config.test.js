// This test file will only be use for initial config.
import path from "path";
import { LocalStorage } from "node-localstorage";
const container = require('~/dependency'),
    DateTimeUtil = container.resolve("DateTimeUtil"),
    currentTime = DateTimeUtil.getCurrentTimeObjForDB();

describe('Initial test configuration', () => {
    test('setting-up test configuration', () => {
        // constructor function to create a storage directory inside our project for test cases.
        var localStorage = new LocalStorage(path.join(__dirname, 'localStorage'));
        // Setting localStorage Item.

        localStorage.setItem('apiHeader', JSON.stringify(
            {
                'device-id': '12345',
                'device-type': 'web',
                'device-token': 'abcxyz',
                'api-key': 'ZeWRpWUPSWMA3psnbJsGN33AF0I8R4HL',
                'access-token': ''
            }
        ));

        localStorage.setItem('masterData', JSON.stringify(
            {
                "refKeys": "colours,helpers,floors,B2B,property_types"
            }
        ));

        localStorage.setItem('userDetails', JSON.stringify(
            {
                normalUserDetail: {
                    'first_name': 'neha',
                    'last_name': 'sharma',
                    'email': 'neha@mailinator.com',
                    'password': 'Neha@1',
                    'cnf_password': 'Neha@1',
                    'dial_code': '91',
                    'phone_country_code': 'in',
                    'phone_num': '1236548',
                    'signup_type': 'normal',

                },

                socialUserDetail: {
                    'first_name': 'neha',
                    'last_name': 'sharma',
                    'email': 'neha13@mailinator.com',
                    'dial_code': '91',
                    'phone_country_code': 'in',
                    'phone_num': '12365489',
                    'signup_type': 'social',
                    'social_id': 'abcxyz',
                    'social_type': 'facebook',
                },
                normalDriverDetail: {
                    'first_name': 'Suraj',
                    'last_name': 'patel',
                    'email': 'suraj@mailinator.com',
                    'password': 'Suraj@1',
                    'cnf_password': 'Suraj@1',
                    'dial_code': '91',
                    'phone_country_code': 'in',
                    'phone_num': '98785123',
                    'signup_type': 'normal',
                    'location': 'Indore',
                    'latitude': '22.7554645',
                    'longitude': '75.4454288',
                    'company_name': 'Mindiii',
                    'licence_plate_number': 'MP09HH1209',
                    'vehicle_type_id': 'lejRej',
                    'vehicle_colour_id': 'lejRej',
                    'vehicle_description': 'My small van',
                    'vehicle_year': '2020',
                    'dl_expire_date': '2024-07-28',
                    'gt_expire_date': '2024-07-29',
                    'hr_expire_date': '2024-07-30',
                    'pl_expire_date': '2024-07-30',
                }
            }
        ));

        localStorage.setItem('AdminData', JSON.stringify(
            {
                addCouponData: {
                    'title': 'Flat discount',
                    'coupon_code': 'FLAT30',
                    'value': '65',
                    'valid_date': '2024-08-23',
                    'coupon_id': '',
                    'action': 1

                },
                tutorialData: {
                    'category_id': '',
                    'videos': '',
                    'description': 'Test tutorial description',
                    'type': 'add',
                    'tutorial_id': '',
                    'vid_id': 1

                },
                categoryData: {
                    'category_id': '',
                    'parent_id': 'vbmOeY',
                    'category_name': 'Ten seater sofa set',
                    'time': 10
                },
                customerData: {
                    'customer_id': ''
                },
                vehicleData: {
                    'vehicle_name': 'truck',
                    'vehicle_description': 'This is truck',
                    'vehicle_id': '',
                    'time': 10
                },
                metaData: {
                    'master_id': '',
                    'keyName': 'colours',
                    'name': 'Red',
                    'value_code': 'F##1213',
                    'time': 10
                },
                profileData:{
                    'old_password':'Mindiii@123',
                    'password':'Mindiii@123',
                    'confirm_password':'Mindiii@123'
                }
            }
        ));

    })
});
