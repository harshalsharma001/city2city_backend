import Path from "path";
import { StatusCodes } from "http-status-codes";
import knexConfig from "~/config/knexfile";

const db = knexConfig;
//masterData service
class masterApiService {

    constructor({ BaseModel, masterApiModel, DateTimeUtil, passwordHash, logger, Email, JwtAuthSecurity, FileUpload, commonHelpers, commonConstants, folderConstants, tableConstants }) {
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
                "vehicle_description",
                "created_at",
                `IF(vehicle_image != "", CONCAT('${process.env.S3_BASE_PATH}${folderPath}/', vehicle_image), vehicle_image) AS vehicle_image`
            ];


            // get vehicle list data
            let varicle_info = await this.baseModel.fetchObjWithSelectedFieldsRow({ 'is_active': 1 }, column, this.tableConstants.C2C_VEHICLE_INFOS, 'id', 'DESC')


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
            const folderPath = this.commonConstants.CATEGORY.icons.FILE_UPLOAD_PATH;
            // get parent id 
            let parent_id = requestData.query.id && requestData.query.id == "" ? 0 : requestData.query.id;
            console.log(requestData.query.id);

            let parent_id_decrypt = await this.commonHelpers.decrypt(parent_id);

            // get category list data
<<<<<<< HEAD
            let category_list = await this.baseModel.fetchObjWithSelectedFields({ 'is_active': this.commonConstants.STATUS.ACTIVE, 'parent_id': parent_id_decrypt }, ['id', 'parent_id', 'name', 'icon', 'time', 'created_at'], this.tableConstants.C2C_CATEGORIES, 'id', 'DESC')
=======
            let category_list = await this.baseModel.fetchObjWithSelectedFieldsRow({ 'is_active': this.commonConstants.STATUS.ACTIVE, 'parent_id': parent_id_decrypt }, ['id', 'parent_id', 'name', `IF(icon != "", CONCAT('${process.env.S3_BASE_PATH}${folderPath}/', icon), icon) AS icon`, 'created_at'], this.tableConstants.C2C_CATEGORIES, 'id', 'DESC')
>>>>>>> 783f81b1287f7c79eb7bccac5ccf9a9ed73b3435

            if (category_list.length > 0) { // check category length 

                // if(requestData.query.is_level == 1){

                await Promise.all(category_list.map(async (obj, index) => {

                    let allSubCatList = await this.subCatList(obj.id); // function for get subcategory  level
                    obj.id = await this.commonHelpers.encrypt(obj.id);
                    obj.subcategory = allSubCatList;

                }));
                // }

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
<<<<<<< HEAD
    async subCatList(id) {

        try {
            let subCatList = await this.baseModel.fetchObjWithSelectedFields({ 'is_active': this.commonConstants.STATUS.ACTIVE, 'parent_id': id }, ['id', 'parent_id', 'name', 'icon', 'time', 'created_at'], this.tableConstants.C2C_CATEGORIES, 'id', 'ASE')
=======
     async subCatList(id) {
        const folderPath = this.commonConstants.CATEGORY.icons.FILE_UPLOAD_PATH;
       
        try {
            let subCatList = await this.baseModel.fetchObjWithSelectedFieldsRow({ 'is_active': this.commonConstants.STATUS.ACTIVE, 'parent_id': id }, ['id', 'parent_id', 'name', `IF(icon != "", CONCAT('${process.env.S3_BASE_PATH}${folderPath}/', icon), icon) AS icon`, 'created_at'], this.tableConstants.C2C_CATEGORIES, 'id', 'ASE')
>>>>>>> 783f81b1287f7c79eb7bccac5ccf9a9ed73b3435

            if (subCatList.length > 0) { // check length

                await Promise.all(subCatList.map(async (objsub, index) => {
                    let subcat = await this.subCatList(objsub.id)
                    objsub.id = await this.commonHelpers.encrypt(objsub.id);

                    objsub.subcategory = subcat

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
<<<<<<< HEAD

    async masterDataList(requestData, userData = "") {
=======
    
     async masterDataList(requestData, userData = "", type = "") {
>>>>>>> 783f81b1287f7c79eb7bccac5ccf9a9ed73b3435

        try {
            const str = requestData.ref_key.replace(", ", ",");
            const refKey = str.split(',');

            if (userData && userData.user_role == this.commonConstants.USER_TYPE.ADMIN) {
                // get data from baseModel
                var masterData = await this.baseModel.fetchObjWhereIn({}, 'data_ref_key', refKey, this.tableConstants.C2C_MASTER_DATA);
            } else {
                // get data from baseModel
                var masterData = await this.baseModel.fetchObjWhereIn({ 'is_active': this.commonConstants.STATUS.ACTIVE }, 'data_ref_key', refKey, this.tableConstants.C2C_MASTER_DATA);
            }

            const groupedObjects = {};
            masterData.forEach(async obj => {
                obj.id = !type ? await this.commonHelpers.encrypt(obj.id) : obj.id ;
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
}

export default masterApiService;

