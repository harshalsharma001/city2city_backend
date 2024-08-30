const Sequencer = require('@jest/test-sequencer').default;
const path = require('path');

class TestSequencer extends Sequencer {
  /**
  * Sort test to determine order of execution
  * Sorting is applied after sharding
  * In order to execute test in non-parallel manner use CLI flag(--runInBand).
  * CLI CMD yarn jest --testSequencer="./src/__test__/testSequencer.js" --runInBand
  */
  sort(tests) {
    const orderPath = [
      path.join(process.cwd(), 'src/__test__/config.test.js'),
      path.join(process.cwd(), 'src/__test__/module/admin_api/auth/authAdmin.test.js'),
      path.join(process.cwd(), 'src/__test__/module/admin_api/coupon/couponAdmin.test.js'),
      path.join(process.cwd(), 'src/__test__/module/admin_api/tutorial/tutorialAdmin.test.js'),
      path.join(process.cwd(), 'src/__test__/module/admin_api/category/categoryAdmin.test.js'),
      path.join(process.cwd(), 'src/__test__/module/admin_api/master/masterAdmin.test.js'),
      path.join(process.cwd(), 'src/__test__/module/admin_api/b2benquiry/b2benquiryAdmin.test.js'),
      path.join(process.cwd(), 'src/__test__/module/admin_api/setting/settingAdmin.test.js'),
      path.join(process.cwd(), 'src/__test__/module/customer_api/master/masterApi.test.js'),
      path.join(process.cwd(), 'src/__test__/module/customer_api/auth_data/authApi.test.js'),
      path.join(process.cwd(), 'src/__test__/module/customer_api/home/homeApi.test.js'),
      path.join(process.cwd(), 'src/__test__/module/customer_api/notification/notificationApi.test.js'),
      path.join(process.cwd(), 'src/__test__/module/customer_api/setting/settingApi.test.js'),
      path.join(process.cwd(), 'src/__test__/module/admin_api/customer/customerAdmin.test.js'),
      path.join(process.cwd(), 'src/__test__/module/driver_api/master_data/masterApi.test.js'),
      path.join(process.cwd(), 'src/__test__/module/driver_api/auth_data/authApi.test.js'),
      path.join(process.cwd(), 'src/__test__/module/driver_api/driver_setting/driverSettingApi.test.js'),
      path.join(process.cwd(), 'src/__test__/module/driver_api/notification/notificationApi.test.js'),
      path.join(process.cwd(), 'src/__test__/module/admin_api/driver/driverAdmin.test.js'),
      path.join(process.cwd(), 'src/__test__/module/admin_api/profile/profileAdmin.test.js'),
      path.join(process.cwd(), 'src/__test__/module/admin_api/notification/notificationAdmin.test.js'),
      path.join(process.cwd(), 'src/__test__/module/admin_api/job/jobAdmin.test.js'),
      path.join(process.cwd(), 'src/__test__/module/admin_api/support/supportAdmin.test.js'),
      path.join(process.cwd(), 'src/__test__/module/driver_api/job/jobDriver.test.js'),
      path.join(process.cwd(), 'src/__test__/module/customer_api/job/jobCustomer.test.js'),

    ];

    console.log('Inside testSequencer');
    console.log(orderPath);
    return tests.sort((testA, testB) => {
      const indexA = orderPath.indexOf(testA.path);
      const indexB = orderPath.indexOf(testB.path);
      if (indexA === indexB) return 0; // do not swap when tests both not specify in order.
      if (indexA === -1) return 1;
      if (indexB === -1) return -1;
      return indexA < indexB ? -1 : 1;
    })
  }
}

module.exports = TestSequencer;