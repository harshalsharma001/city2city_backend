import { StatusCodes } from "http-status-codes";

//setting service
class settingService {

    constructor({ settingModel, DateTimeUtil, passwordHash, logger, Email, JwtAuthSecurity, FileUpload, commonHelpers, commonConstants, folderConstants, tableConstants, BaseModel }) {
        this.settingModel = settingModel;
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

    }

    async serviceChargeData(req) {
        try {
            let serviceChargeData = await this.settingModel.fetchObj({}, this.tableConstants.C2C_SERVICE_CHARGES);

            serviceChargeData.forEach(element => {
                element.id = this.commonHelpers.encrypt(element.id);
            });

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', serviceChargeData);

        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }

    async updateServiceChargeData(req) {
        try {

            let flat_value = req.body.flat_value,
                percent_value = req.body.percent_value,
                is_active = req.body.status,
                id = this.commonHelpers.decrypt(req.body.id),
                checkServiceChargeData = await this.settingModel.fetchFirstObj({ 'id': id }, this.tableConstants.C2C_SERVICE_CHARGES);

            if (!checkServiceChargeData) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'USER_NOT_FOUND')
            }

            await this.settingModel.updateObj({ 'flat_value': flat_value, 'percent_value': percent_value, 'is_active': is_active, 'updated_on': this.DateTimeUtil.getCurrentTimeObjForDB() }, { 'id': id }, this.tableConstants.C2C_SERVICE_CHARGES);

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')

        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }

    async dashboardData(req) {
        try {

            const [totalUsersCount, totalDriversCount, totalJobsCount] = await Promise.all([

                this.settingModel.getCount(this.tableConstants.C2C_USERS, { 'user_role': this.commonConstants.USER_TYPE.CUSTOMER }),

                this.settingModel.getCount(this.tableConstants.C2C_USERS, { 'user_role': this.commonConstants.USER_TYPE.DRIVER }),

                this.settingModel.getCount(this.tableConstants.C2C_JOBS)

            ]);

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { totalUsersCount, totalDriversCount, totalJobsCount })

        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }

    async updateRating(req) {
        try {
            const rating_id = this.commonHelpers.decrypt(req.body.rating_id),
                updateData = {
                    'review_title': req.body.review_title,
                    'review_desc': req.body.review_desc,
                    'rating': req.body.rating,
                    'updated_at': this.DateTimeUtil.getCurrentTimeObjForDB()
                },
                checkRatingId = await this.settingModel.fetchFirstObj({ 'id': rating_id }, this.tableConstants.C2C_STATIC_RATINGS);

            if (checkRatingId == undefined) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_RATING_ID');
            }

            const updateRating = await this.settingModel.updateObj(updateData, { 'id': rating_id }, this.tableConstants.C2C_STATIC_RATINGS);

            if (updateRating) {
                return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')
            }


        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }

    async updateCommission(req) {
        try {
            const option_type = req.body.option_type,
                option_name = req.body.option_name,
                option_value = req.body.option_value;

            if (option_type == this.commonConstants.COMMISSION) {

                const checkCommission = await this.settingModel.fetchFirstObj({ 'option_type': this.commonConstants.COMMISSION, 'option_name': option_name }, this.tableConstants.C2C_OPTIONS);
                if (checkCommission == undefined) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_TYPE')
                }
            } else if (option_type == this.commonConstants.PAGE) {

                const checkPage = await this.settingModel.fetchFirstObj({ 'option_type': this.commonConstants.PAGE, 'option_name': option_name }, this.tableConstants.C2C_OPTIONS);
                if (checkPage == undefined) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_TYPE')
                }
            } else if (option_type == this.commonConstants.LIFT_TIME) {

                const checkLiftTime = await this.settingModel.fetchFirstObj({ 'option_type': this.commonConstants.LIFT_TIME, 'option_name': option_name }, this.tableConstants.C2C_OPTIONS);
                if (checkLiftTime == undefined) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_TYPE')
                }
            } else {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_TYPE')
            }

            const updateData = {
                'option_name': option_name,
                'option_value': option_value,
                'updated_at': this.DateTimeUtil.getCurrentTimeObjForDB()
            },
                updateSetting = await this.settingModel.updateObj(updateData, { 'option_type': option_type, 'option_name': option_name }, this.tableConstants.C2C_OPTIONS);

            if (updateSetting) {
                return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')
            }

        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }

    async addQuestion(req){
        try {
            const question = req.body.question,
            answer = req.body.answer,
            updateObj = {
                'question':question,
                'answer':answer
            },
            fetchQuestion = await this.settingModel.fetchFirstObj({'question':question}, this.tableConstants.C2C_FAQ);

            if (fetchQuestion) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'QUESTION_ALREADY_EXISTS')
            }

            const addQuestion = await this.settingModel.createObj(updateObj, this.tableConstants.C2C_FAQ);
          
            if (addQuestion) {
            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')
            }

        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }

    async deleteQuestion(req){
        try {
            const question_id = await this.commonHelpers.decrypt(req.query.question_id),
            fetchQuestion = await this.settingModel.fetchFirstObj({'id':question_id}, this.tableConstants.C2C_FAQ);

            if (!fetchQuestion) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_QUESTION_ID')
            }
            const deleteQuestion = await this.settingModel.deleteObj({'id':question_id}, this.tableConstants.C2C_FAQ);

            if (deleteQuestion) {
            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')
            }

        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }

    //delete user account
    async deleteAccount(requestParam) {
        try {
            const userId = await this.commonHelpers.decrypt(requestParam.userId)

            //check user is valid or not
            const fetchUserData = await this.settingModel.fetchFirstObj({'id':userId, 'is_deleted': this.commonConstants.STATUS.NOT_DELETED}, this.tableConstants.C2C_USERS);

            if (!fetchUserData) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'USER_NOT_FOUND')
            }
           
            //Prepare query
            const where = {
                'id': userId
            },
            //update data into user table
            updateData = {
                'deleted_at': this.DateTimeUtil.getCurrentTimeObjForDB(),
                'is_deleted': this.commonConstants.STATUS.DELETED
            },
            //user devices data update
            deviceData = {
                'device_token': '',
                'device_id': ''
            },
            whereQuery = {
                'user_id': userId
            }

            let whereRequest = {}, 
            whereUserId = {},
            whereInKey = "job_status",
            whereInReq = [this.commonConstants.JOB.JOB_STATUS.PENDING, this.commonConstants.JOB.JOB_STATUS.INPROGRESS]

            if (fetchUserData.user_role == this.commonConstants.USER_TYPE.CUSTOMER) {
                whereUserId = { 'user_id': userId }
                whereRequest = { 'user_id': userId,'request_status': this.commonConstants.JOB.REQUEST_STATUS.ACCEPT }
            } else {
                whereUserId = { 'driver_id': userId }
                whereRequest = { 'driver_id': userId, 'request_status': this.commonConstants.JOB.REQUEST_STATUS.ACCEPT }
            }

            const checkJobs = await this.baseModel.fetchObjWhereIn(whereRequest, whereInKey, whereInReq, this.tableConstants.C2C_JOBS);
        
            //Check user can delete account or not
            if (checkJobs.length > 0) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "USER_NOT_DELETED_ACCOUNT")
            } 

            //Check any job is exits in db or not for user of soft delete
            const checkJobsData = await this.baseModel.fetchObjWithSelectedFields(whereUserId, ['id'], this.tableConstants.C2C_JOBS);
       
            if( checkJobsData.length > 0 ) {
                  //Update deleted status
                await this.baseModel.updateObj(updateData, where, this.tableConstants.C2C_USERS);
                await this.baseModel.updateObj(deviceData, whereQuery, this.tableConstants.C2C_USER_DEVICES);
            }
            else {  // If any job not exits in db than hard deleted user
                await this.baseModel.deleteObj(where, this.tableConstants.C2C_USERS);
                await this.baseModel.deleteObj(whereQuery, this.tableConstants.C2C_USER_DEVICES);
            }

            // return login success response
            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')

        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }


}

module.exports = settingService;