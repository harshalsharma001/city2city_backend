import BaseModel from '~/models/BaseModel';
import tableConstants from '~/constants/tableConstants';


class vehicleModel extends BaseModel {

    constructor({ db, logger, commonConstants }) {
        super();
        this.db = db;
        this.logger = logger;
        this.commonConstants = commonConstants;
    }

    /** 
        function to fetch driver vehicle list
        @query  where condition
    */
    async getVehicleList(query, offset, limit=10) {
        try {
            const folderPath = this.commonConstants.VEHICLE.FILE_UPLOAD_PATH;

            // Define the columns to be selected
            const column = [
                "uv.id",
                "uv.licence_plate_number",
                "uv.year",
                "uv.vehicle_description",
                "md.value_name",
                "v.vehicle_name",
                this.db.raw(`IF(uv.vehicle_image != "", CONCAT('${process.env.S3_BASE_PATH}${folderPath}/', uv.vehicle_image), uv.vehicle_image) AS vehicle_image`)
            ];

            const res = this.db(`${tableConstants.C2C_USER_VEHICLES} as uv`)
                .select(column)
                .innerJoin(`${tableConstants.C2C_VEHICLE_INFOS} as v`, "v.id", "uv.vehicle_type_id")
                .innerJoin(`${tableConstants.C2C_MASTER_DATA} as md`, "md.id", "uv.colour_id")
                .where(query)
                .offset(offset)
                .limit(limit);

            const result = await res;
            return result;

        } catch (error) {
            return error;
        }

    }

    /** 
       function to fetch driver data
       @query  where condition
   */
    async getUserData(query) {
        try {
            const folderPath = this.commonConstants.USER_PROFILE.FILE_UPLOAD_PATH;

            // Define the columns to be selected
            const column = [
                "first_name",
                "last_name",
                "email",
                "dial_code",
                "phone_number",
                this.db.raw(`IF(image != "", CONCAT('${process.env.S3_BASE_PATH}${folderPath}/', image), image) AS profile_image`)
            ];

            const res = this.db(`${tableConstants.C2C_USERS}`)
                .select(column)
                .where(query)

            const result = await res;
            return result[0];

        } catch (error) {
            return error;
        }

    }
}

module.exports = vehicleModel;