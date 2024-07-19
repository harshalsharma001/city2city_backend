import { StatusCodes } from "http-status-codes";

//Customer service
class customerService {

    constructor({ customerModel, DateTimeUtil, passwordHash, logger, Email, JwtAuthSecurity, FileUpload, commonHelpers, commonConstants, folderConstants, tableConstants, BaseModel, StripeLib }) {
        this.customerModel = customerModel;
        this.DateTimeUtil = DateTimeUtil;
        this.passwordHash = passwordHash;
        this.logger = logger;
        this.Email = Email;
        this.JwtAuthSecurity = JwtAuthSecurity;
        this.FileUpload = FileUpload;
        this.commonHelpers = commonHelpers;
        this.commonConstants = commonConstants;
        this.folderConstants = folderConstants;
        this.tableConstants = tableConstants;
        this.baseModel = BaseModel;
        this.StripeLib = StripeLib;
    }

    async customerList(req) {
        try {

            let page_no = req.query.page_no;
            if (page_no <= 0 || page_no == undefined) {
                page_no = 1;
            }

            let limit = this.commonConstants.ADMIN.LIST_LIMIT,
                offset = (page_no - 1) * limit,
                search = req.query.search;

            let totalData = offset + limit,
                loadMore = false,
                list_type = req.query.list_type,
                where = {
                    'user_role': this.commonConstants.USER_TYPE.CUSTOMER,
                    'is_deleted': this.commonConstants.STATUS.NOT_DELETED
                };

            if (list_type == this.commonConstants.DELETED_ACCOUNT) {
                where.is_deleted = this.commonConstants.STATUS.DELETED
            }

            if (list_type == this.commonConstants.ACTIVE_ACCOUNT) {
                where.is_active = this.commonConstants.STATUS.ACTIVE
            }

            const [customerList, customerCount] = await Promise.all([
                this.customerModel.fetchCustomerList(where, search, limit, offset, this.tableConstants.C2C_USERS),
                this.customerModel.fetchCustomerList(where, search, limit, offset, this.tableConstants.C2C_USERS, 1)
            ]);

            customerList.forEach(element => {
                element.id = this.commonHelpers.encrypt(element.id)
            });

            if (totalData < customerCount) {
                loadMore = true;
            }

            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { customerList, loadMore, customerCount })

        } catch (error) {
            this.logger.error(error); // error case 
            return error;
        }
    }

    async customerDetails(req) {
        try {
            let customer_id = this.commonHelpers.decrypt(req.body.customer_id);

            let customerData = await this.customerModel.fetchCustomerDetails(customer_id, this.tableConstants.C2C_USERS);

            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { customerData })

        } catch (error) {
            this.logger.error(error); // error case 
            return error;
        }
    }

    async createGuestCustomer(req) {
        try {

            // get data from request body
            var first_name = req.body.first_name,
                last_name = req.body.last_name,
                email = req.body.email,
                dial_code = req.body.dial_code,
                phone_country_code = req.body.phone_country_code,
                phone_num = req.body.phone_num,
                signup_type = 'normal',
                currentTime = this.DateTimeUtil.getCurrentTimeObjForDB(),
                currentYear = this.DateTimeUtil.getCurrentYear(),
                nextYear = this.DateTimeUtil.getNextYear();

            // if email not empty then check email 
            if (email) {

                var fetchExistingUserByEmail = await this.baseModel.fetchFirstObj({ "email": email, "is_deleted": this.commonConstants.STATUS.NO }, this.tableConstants.C2C_USERS);

                if (fetchExistingUserByEmail && fetchExistingUserByEmail.signup_type == signup_type && fetchExistingUserByEmail.user_role == this.commonConstants.USER_TYPE.DRIVER) {

                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'USERS_ALREADY_ASSOSIATED_WITH_DRIVER')

                }

                else if (fetchExistingUserByEmail && fetchExistingUserByEmail.signup_type == signup_type && fetchExistingUserByEmail.user_role == this.commonConstants.USER_TYPE.CUSTOMER) {

                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EMAIL_EXIST')

                }

                else if (fetchExistingUserByEmail && fetchExistingUserByEmail.signup_type == this.commonConstants.SIGNUP_TYPE.SOCIAL) {
                    return {
                        status_code: StatusCodes.BAD_REQUEST,
                        code: await this.commonHelpers.getResponseCode('EMAIL_LINKED_WITH_SOCIAL'),
                    };
                }

                else if (fetchExistingUserByEmail && fetchExistingUserByEmail.signup_type == this.commonConstants.SIGNUP_TYPE.NORMAL) {
                    return {
                        status_code: StatusCodes.BAD_REQUEST,
                        code: await this.commonHelpers.getResponseCode('EMAIL_LINKED_WITH_NORMAL'),
                    };
                }
            }

            // if phone _number not empty then check phone number 
            if (phone_num && dial_code) {
                var fetchExistingUserByPhoneNum = await this.baseModel.fetchFirstObj({ "dial_code": dial_code, "phone_number": phone_num, "is_deleted": this.commonConstants.STATUS.NO }, this.tableConstants.C2C_USERS);

                if (fetchExistingUserByPhoneNum && (fetchExistingUserByPhoneNum.phone_number == phone_num && fetchExistingUserByPhoneNum.dial_code == dial_code)) {
                    return {
                        status_code: StatusCodes.BAD_REQUEST,
                        code: await this.commonHelpers.getResponseCode('PHONE_NUMBER_EXIST'),
                    };
                }
            }

            // data for insert  
            var insertData = {
                'first_name': first_name,
                'last_name': last_name,
                'email': email,
                'dial_code': dial_code,
                "unique_id": await this.commonHelpers.generateRandomNumericStringFromTime(8, 'C'),
                'phone_number': phone_num,
                'country_code': phone_country_code,
                'user_role': this.commonConstants.USER_TYPE.CUSTOMER,
                'signup_type': this.commonConstants.SIGNUP_TYPE.NORMAL,
                'created_at': currentTime,
            };

            let randomPassword = this.commonHelpers.getRandomPassword(),
                cryptRandomPassword = await this.passwordHash.cryptPassword(randomPassword);
            insertData.password = cryptRandomPassword;

            var userId = await this.baseModel.createObj(insertData, this.tableConstants.C2C_USERS);

            if (userId) {
                // data for insert  
                var deviceDataInsert = {

                    'user_id': userId[0],
                    'device_id': req.headers["device-id"],
                    'device_token': req.headers["device-token"],
                    'device_type': req.headers["device-type"],
                    'created_at': currentTime,

                };
                var userID = await this.baseModel.createObj(deviceDataInsert, this.tableConstants.C2C_USER_DEVICES);

            }

            // create stripe customer id start
            await this.StripeLib.createCustomer(email).then(
                async (customer) => {
                    if (customer.id) {
                        const updateData = {
                            stripe_customer_id: customer.id,
                        };
                        const updatedData = await this.baseModel.updateObj(updateData, { 'id': userId[0] }, this.tableConstants.C2C_USERS);

                    }
                }
            );

            const mailOptions = {
                from: process.env.SMTP_FROM_MAIL, // sender address 
                to: email, // receiver email
                subject: `Your ${process.env.APP_NAME} login credentials`,
                template: 'guestUserEmail', // the name of the template file i.e guestUserEmail.handlebars
                context: {
                    email: email,
                    password: randomPassword,
                    admin_base_url: process.env.ASSETS_URL_BASE,
                    logo_img: `${process.env.ASSETS_URL_BASE}/image/logo.png`,
                    app_name: process.env.APP_NAME,
                    currentYear: currentYear,
                    nextYear: nextYear
                }
            };

            this.Email.sendEmail(mailOptions).then(async (emailReturn) => {
                if (emailReturn.emailReturn == true) {
                }
            })

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { 'userId': this.commonHelpers.encrypt(userId[0]) })

        } catch (error) {
            this.logger.error(error); // error case 
            return error;
        }
    }

}

module.exports = customerService;