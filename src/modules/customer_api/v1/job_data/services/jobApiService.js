import Path from "path";
import { StatusCodes } from "http-status-codes";

class jobApiService {
    constructor({ BaseModel, authApiModel, DateTimeUtil, passwordHash, logger, Email, JwtAuthSecurity, FileUpload, commonHelpers, commonConstants, folderConstants, tableConstants }) {
        this.authApiModel = authApiModel;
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

    /**
     *  Create job api 
     * @param {*} req 
     * @returns 
     */

    async createJob(req) {
        console.log('createJobreq', req.body);
        try {

            /** Get requestion body */
            const category_id = await this.commonHelpers.decrypt(req.body.category_id),
            source_location = req.body.source_location,
            source_latitude = req.body.source_latitude,
            source_longitude = req.body.source_longitude,
            source_floor_id = req.body.source_floor_id,
            is_source_lift = req.body.is_source_lift,
            destination_location = req.body.destination_location,
            destination_latitude = req.body.destination_latitude,
            destination_longitude = req.body.destination_longitude,
            destination_floor_id = req.body.destination_floor_id,
            is_destination_lift = req.body.is_destination_lift,
            vehicle_type_id = this.commonHelpers.decrypt(req.body.vehicle_type_id),
            availability_date = req.body.availability_date,
            availability_time = req.body.availability_time,
            estimated_arrival_time = req.body.estimated_arrival_time,
            is_packing = req.body.is_packing,
            driver_id = this.commonHelpers.decrypt(req.body.driver_id)

            /** Check category id */
            const fetchExistingCategoryId = await this.baseModel.fetchFirstObj({ "id": category_id,"parent_id": this.commonConstants.PARENTID }, this.tableConstants.C2C_CATEGORIES);

            if(fetchExistingCategoryId == undefined){ /** If category id not found then return error */
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'CATEGORY_ID_NOT_FOUND')

            }

            /** Check vehicle type id */
            const fetchExistingVehicleTypeId = await this.baseModel.fetchFirstObj({ "id": vehicle_type_id }, this.tableConstants.C2C_VEHICLE_INFOS);

            if(fetchExistingVehicleTypeId == undefined){ /** If vehicle type id not found then return error */
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'VEHICLE_TYPE_ID_NOT_FOUND')
 
            }
            /** Check driver id */
            const fetchExistingDriverId = await this.baseModel.fetchFirstObj({ "id": driver_id, "user_role" : this.commonConstants.USER_TYPE.DRIVER}, this.tableConstants.C2C_USERS);

            if(fetchExistingDriverId == undefined){ /** If  driver id not found then return error */
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'DRIVER_ID_NOT_FOUND')
 
            }

            /**If add stop not empty then check it's  formate valid or not 

            if(req.body.add_stop != undefined){

             
           

            }*/



        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }

}



module.exports = jobApiService; // export module 