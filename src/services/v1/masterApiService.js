import Path from "path";
import { StatusCodes } from "http-status-codes";
import knexConfig from "~/config/knexfile";

const db = knexConfig;
//masterData service
class masterApiService {

    constructor({ BaseModel, masterApiModel, DateTimeUtil, passwordHash, logger, Email, JwtAuthSecurity, FileUpload, commonHelpers, commonConstants, folderConstants, tableConstants, VehicleInfoLib }) {
        this.masterApiModel = masterApiModel;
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
        this.VehicleInfoLib = VehicleInfoLib;

    }

    /*
   Vehicle data List 
   @requestData request body data
   @requestHeader request header data
   */
    async vehicleInfoList(requestData) {
        try {

            const folderPath = this.commonConstants.VEHICLE_TYPE.FILE_UPLOAD_PATH;

            // Define the columns to be selected
            const column = [
                "id",
                "vehicle_image",
                "vehicle_name",
                "size",
                "vehicle_description",
                "time",
                "created_at",
                `IF(vehicle_image != "", CONCAT('${process.env.S3_BASE_PATH}${folderPath}/', vehicle_image), vehicle_image) AS vehicle_image`
            ];

            // get vehicle list data
            let varicle_info = await this.baseModel.fetchObjWithSelectedFieldsRow({ 'is_active': 1 }, column, this.tableConstants.C2C_VEHICLE_INFOS, 'id', 'ASC')


            // code for encrypt id (primary key)
            varicle_info.forEach(async obj => {
                obj.id = await this.commonHelpers.encrypt(obj.id);


            });
            // return response
            return {
                status_code: StatusCodes.OK,
                code: await this.commonHelpers.getResponseCode('SUCCESS'),
                response: varicle_info
            };


        } catch (error) {
            this.logger.error(error); // error case 
            return error;
        }
    }


    /*
     category data List 
     @requestData request body data
     @requestHeader request header data
     */

    async categoriesList(requestData) {
        try {
            const folderPath = this.commonConstants.CATEGORY.ICONS.FILE_UPLOAD_PATH;
            // get parent id 
            let parent_id = requestData.query.id && requestData.query.id == "" ? 0 : requestData.query.id;

            let parent_id_decrypt = await this.commonHelpers.decrypt(parent_id);

            // get category list data
            let category_list = await this.baseModel.fetchObjWithSelectedFieldsRow({ 'is_active': this.commonConstants.STATUS.ACTIVE, 'parent_id': parent_id_decrypt }, ['id', 'parent_id', 'name', 'time', `IF(icon != "", CONCAT('${process.env.S3_BASE_PATH}${folderPath}/', icon), icon) AS icon`, 'created_at'], this.tableConstants.C2C_CATEGORIES, 'id', 'ASC')

            if (category_list.length > 0) { // check category length 

                await Promise.all(category_list.map(async (obj, index) => {

                    if (requestData.query.is_level == "true") {

                        let allSubCatList = await this.subCatList(obj.id, requestData.query.is_level); // function for get subcategory  level
                        obj.subcategory = allSubCatList;
                    }

                    obj.id = await this.commonHelpers.encrypt(obj.id);
                    obj.parent_id = await this.commonHelpers.encrypt(obj.parent_id);

                }));

            }

            // retrun response 
            return {
                status_code: StatusCodes.OK,
                code: this.commonHelpers.getResponseCode('SUCCESS'),
                response: category_list
            };

        } catch (error) {
            this.logger.error(error); // error case 
            return error;
        }
    }

    // function for get subcategory 
    async subCatList(id, is_level, table = this.tableConstants.C2C_CATEGORIES, type) {
        table = (type == "support category") ? this.tableConstants.C2C_SUPPORT_CATEGORIES : this.tableConstants.C2C_CATEGORIES;
        const folderPath = this.commonConstants.CATEGORY.ICONS.FILE_UPLOAD_PATH;

        try {
            let column = (type == "support category") ? ['id', 'parent_id', 'name', 'description', 'created_at'] : ['id', 'parent_id', 'name', 'time', `IF(icon != "", CONCAT('${process.env.S3_BASE_PATH}${folderPath}/', icon), icon) AS icon`, 'created_at'],
                subCatList = await this.baseModel.fetchObjWithSelectedFieldsRow({ 'is_active': this.commonConstants.STATUS.ACTIVE, 'parent_id': id }, column, table, 'id', 'ASC');

            if (subCatList.length > 0) { // check length

                await Promise.all(subCatList.map(async (objsub, index) => {

                    if (is_level == "true") {

                        let subcat = await this.subCatList(objsub.id, is_level);

                        objsub.subcategory = subcat

                    }
                    objsub.id = await this.commonHelpers.encrypt(objsub.id);
                    objsub.parent_id = await this.commonHelpers.encrypt(objsub.parent_id);

                }));

                return subCatList;

            } else {
                return subCatList;

            }
        } catch (error) {
            this.logger.error(error); // error case 
            return error; // return error 
        }
    }


    /*
     master data List 
     @requestData request query params
     @refkey : colours, helpers, fools, etc
     @requestHeader request header data
     */

    async masterDataList(requestData, userData = "", type = "") {

        try {
            const str = requestData.ref_key.replace(", ", ",");
            const refKey = str.split(','),
                list_type = requestData.list_type;

            if (userData && userData.user_role == this.commonConstants.USER_TYPE.ADMIN) {
                // get data from baseModel
                var masterData = await this.baseModel.fetchObjWhereIn({}, 'data_ref_key', refKey, this.tableConstants.C2C_MASTER_DATA, list_type);
            } else {
                // get data from baseModel
                var masterData = await this.baseModel.fetchObjWhereIn({ 'is_active': this.commonConstants.STATUS.ACTIVE }, 'data_ref_key', refKey, this.tableConstants.C2C_MASTER_DATA);
            }

            const groupedObjects = {};
            masterData.forEach(async obj => {
                obj.id = !type ? await this.commonHelpers.encrypt(obj.id) : obj.id;
                const key = obj.data_ref_key;

                if (!groupedObjects[key]) {
                    groupedObjects[key] = [];
                }
                const { data_ref_key, ...updatedObj } = obj;
                groupedObjects[key].push(updatedObj); // push data according to key
            });

            const resultObject = groupedObjects;

            // return success response
            return {
                status_code: StatusCodes.OK,
                code: await this.commonHelpers.getResponseCode('SUCCESS'),
                response: resultObject
            };


        } catch (error) { // return error response
            this.logger.error(error);
            return error;
        }
    }

    async ratingList(requestData) {
        try {
            const fetchAllCategory = await this.baseModel.fetchAll(this.tableConstants.C2C_STATIC_RATINGS);

            for (let index = 0; index < fetchAllCategory.length; index++) {
                const element = fetchAllCategory[index];
                element.id = this.commonHelpers.encrypt(element.id);
            }

            // retrun response 
            return {
                status_code: StatusCodes.OK,
                code: this.commonHelpers.getResponseCode('SUCCESS'),
                response: fetchAllCategory
            };

        } catch (error) {
            this.logger.error(error); // error case 
            return error;
        }
    }

    async fetchCommission(req) {
        try {
            const type = req.query.type == undefined || req.query.type == '' ? this.commonConstants.PAGE : req.query.type,
                where = { 'option_type': type };

            if (type == this.commonConstants.PAGE) {
                if (!req.query.option_name) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'OPTION_NAME_REQUIRED')
                }
                where.option_name = req.query.option_name
            }

            const fetchCommission = await this.baseModel.fetchObj(where, this.tableConstants.C2C_OPTIONS);

            for (let index = 0; index < fetchCommission.length; index++) {
                const element = fetchCommission[index];
                element.id = await this.commonHelpers.encrypt(element.id)

            }
            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', fetchCommission)

        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }

    async tutorialList(req) {
        try {

            let category_id = req.query.category_id ? req.query.category_id.trim().replace(", ", ",").split(',') : '',
                tutorialList = [];

            if (category_id && category_id != '') {

                if (category_id.length > 0) {
                    for (let index = 0; index < category_id.length; index++) {
                        let element = category_id[index];
                        element = await this.commonHelpers.decrypt(element)

                        var tutorial = await this.masterApiModel.fetchtutorialList(element, this.tableConstants.C2C_TUTORIAL),
                            fetchCategory = await this.baseModel.fetchFirstObj({ 'id': element }, this.tableConstants.C2C_CATEGORIES);
                        if (fetchCategory == undefined) {
                            return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'CATEGORY_ID_NOT_FOUND')
                        }

                        if (tutorial != null) {

                            tutorialList.push(tutorial)
                        }
                    }
                }
            } else {
                tutorialList = await this.masterApiModel.fetchtutorialList('', this.tableConstants.C2C_TUTORIAL);
            }

            tutorialList.forEach(element => {
                element.id = this.commonHelpers.encrypt(element.id)
                element.category_id = this.commonHelpers.encrypt(element.category_id)

                element.videos = JSON.parse(element.videos);

                if (element.videos == undefined) { delete element.videos };

                for (let index = 0; index < element.videos.length; index++) {
                    const elemnt = element.videos[index];
                    elemnt.name = `${process.env.S3_BASE_PATH}${this.commonConstants.TUTORIAL_PATH}/${elemnt.name}`;
                }
            });


            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { tutorialList })

        } catch (error) {
            this.logger.error(error); // error case 
            return error;
        }
    }

    /*
    Function to save contact support data
    @requestData userData data
    */
    async supportCategoryList(requestData) {
        try {
            // get parent id 
            let parent_id = requestData.query.parent_id && requestData.query.parent_id == "" ? 0 : requestData.query.parent_id;

            let parent_id_decrypt = await this.commonHelpers.decrypt(parent_id),
                where = { 'is_active': this.commonConstants.STATUS.ACTIVE, 'parent_id': parent_id_decrypt };

            // get category list data
            let category_list = await this.baseModel.fetchObjWithSelectedFieldsRow(where, ['id', 'parent_id', 'name', 'description', 'created_at'], this.tableConstants.C2C_SUPPORT_CATEGORIES, 'id', 'ASC');

            if (category_list.length > 0) { // check category length 

                await Promise.all(category_list.map(async (obj, index) => {

                    if (requestData.query.is_level == "true") {

                        let allSubCatList = await this.subCatList(obj.id, requestData.query.is_level, this.tableConstants.C2C_SUPPORT_CATEGORIES, "support category"); // function for get subcategory  level

                        obj.subcategory = allSubCatList;
                    }

                    obj.id = await this.commonHelpers.encrypt(obj.id);
                    obj.parent_id = await this.commonHelpers.encrypt(obj.parent_id);
                }));

            }

            // retrun response 
            return {
                status_code: StatusCodes.OK,
                code: this.commonHelpers.getResponseCode('SUCCESS'),
                response: category_list
            };

        } catch (error) {
            this.logger.error(error); // error case 
            return error;
        }
    }

    async faqList(req) {
        try {
            const fetchFaq = await this.baseModel.fetchAll(this.tableConstants.C2C_FAQ, 'desc');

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


    async getVehicleInfo(requestData) {
        try {
            const registrationNumber = requestData.params.registration_number;
            const vehicle_info = await this.VehicleInfoLib.getVehicleDetails(registrationNumber);

            if (vehicle_info.status) {
                // ✅ success
                return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', vehicle_info.data
                );
            } else {
                // ❌ failed (API error or invalid registration number)
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'FAILED', vehicle_info.data
                );
            }

        } catch (error) {
            this.logger.error(error);
            return await this.commonHelpers.prepareResponse(
                StatusCodes.INTERNAL_SERVER_ERROR,
                'ERROR',
                error.message
            );
        }
    }

}



export default masterApiService;

