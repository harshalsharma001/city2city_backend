import Path from "path";
import { StatusCodes } from "http-status-codes";

//masterData service
class masterDataService {

    constructor({ masterDataModel, DateTimeUtil, passwordHash, logger, Email, JwtAuthSecurity, FileUpload, commonHelpers, commonConstants, folderConstants, tableConstants }) {
        this.masterDataModel = masterDataModel;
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

    /*
   Master data List 
   @requestData request body data
   @requestHeader request header data
   */
    async masterDataList(requestData) {
        try {

            const refKey = requestData.ref_key.split(','),
                for_admin = requestData.for_admin;

            var masterData = await this.masterDataModel.fetchMasterDataList(refKey, for_admin, this.tableConstants.C2C_MASTER_DATA)

            const groupedObjects = {};

            masterData.forEach(async obj => {
                obj.id = await this.commonHelpers.encrypt(obj.id);
                const key = obj.data_ref_key;

                if (!groupedObjects[key]) {
                    groupedObjects[key] = [];
                }
                const { data_ref_key, ...updatedObj } = obj;
                groupedObjects[key].push(updatedObj);
            });

            const resultObject = groupedObjects;

            return {
                status_code: StatusCodes.OK,
                code: await this.commonHelpers.getResponseCode('SUCCESS'),
                response: resultObject
            };


        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }

}

module.exports = masterDataService;