import { StatusCodes } from "http-status-codes";

//setting service
class settingService {

    constructor({ settingModel, DateTimeUtil, passwordHash, logger, Email, JwtAuthSecurity, FileUpload, commonHelpers, commonConstants, folderConstants, tableConstants }) {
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
    
    async faqList(req){
        try {
            const fetchFaq = await this.settingModel.fetchAll(this.tableConstants.C2C_FAQ);

            for (let index = 0; index < fetchFaq.length; index++) {
                const element = fetchFaq[index];
                element.id = await this.commonHelpers.encrypt(element.id)
            }
            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', fetchFaq)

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
}

module.exports = settingService;