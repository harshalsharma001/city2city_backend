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
                'device-type': '1',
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

        localStorage.setItem('customerUserDetail', JSON.stringify(
            {
                'first_name':'neha',
                'last_name':'sharma',
                'email':'neha@mailinator.com',
                'password':'Neha@1',
                'cnf_password':'Neha@1',
                'dial_code':'91',
                'phone_country_code':'in',
                'phone_num':'1236548',
            }
        ));

    })
});
