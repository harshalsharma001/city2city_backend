import BaseModel from '~/models/BaseModel';
import tableConstants from '~/constants/tableConstants';


class profileModel extends BaseModel {

    constructor({ db, logger, commonConstants }) {
        super();
        this.db = db;
        this.logger = logger;
        this.commonConstants = commonConstants;
    }

    /** 
      function to fetch driver document data
      @query  where condition
  */
    async getDocumentData(query) {
        try {
            const folderPath = this.commonConstants.DOCUMENTS.FILE_UPLOAD_PATH;

            // Define the columns to be selected
            const column = [
                "id",
                "document_type",
                "expiry_date",
                "status",
                this.db.raw(`IF(ducument != "", CONCAT('${process.env.S3_BASE_PATH}${folderPath}/', ducument), ducument) AS document_image`)
            ];

            const res = this.db(`${tableConstants.C2C_USER_DOCUMENTS}`)
                .select(column)
                .where(query)

            const result = await res;
            return result;

        } catch (error) {
            return error;
        }

    }

    /** 
      function to fetch service list
      @query  where condition
  */
    async getServiceList(query) {
        try {
            const folderPath = this.commonConstants.CATEGORY.ICONS.FILE_UPLOAD_PATH;

            // Define the columns to be selected
            const column = [
                "ds.id",
                "c.name",
                "ds.category_id",
                "status",
                this.db.raw(`IF(icon != "", CONCAT('${process.env.S3_BASE_PATH}${folderPath}/', icon), icon) AS icon_image`)
            ];

            const res = this.db(`${tableConstants.C2C_DRIVER_SERVICES} as ds`)
                .select(column)
                .innerJoin(`${tableConstants.C2C_CATEGORIES} as c`, "c.id", "ds.category_id")
                .where(query)

            const result = await res;
            return result;

        } catch (error) {
            return error;
        }

    }

    /** 
         function to fetch driver vehicle list
         @query  where condition
     */
    async getVehicleList(query, offset, limit = 10, detail = 0) {
        const folderPath = this.commonConstants.VEHICLE.FILE_UPLOAD_PATH;

        // Define the columns to be selected
        const column = [
            "uv.id",
            "uv.licence_plate_number",
            "uv.year",
            "uv.vehicle_infos_json",
            "uv.vehicle_description",
            "uv.vehicle_type_id",
            "uv.colour_id",
            "uv.status",
            // "md.value_name",
            "v.vehicle_name",
            this.db.raw(`IF(uv.vehicle_image != "", CONCAT('${process.env.S3_BASE_PATH}${folderPath}/', uv.vehicle_image), uv.vehicle_image) AS vehicle_image`)
        ];

        const res = this.db(`${tableConstants.C2C_USER_VEHICLES} as uv`)
            .select(column)
            .innerJoin(`${tableConstants.C2C_VEHICLE_INFOS} as v`, "v.id", "uv.vehicle_type_id")
            // .innerJoin(`${tableConstants.C2C_MASTER_DATA} as md`, "md.id", "uv.colour_id")
            .where(query)
        if (detail == 0) {

            res.offset(offset)
            res.limit(limit)
        }
        if (detail == 1) {
            res.first()
        }
        res.orderBy("uv.created_at", "DESC")


        const result = await res;
        return result;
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

module.exports = profileModel;