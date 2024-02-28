import BaseModel from '~/models/BaseModel';

class masterDataModel extends BaseModel {
    constructor({ db, logger, commonConstants, tableConstants }) {
        super();
        this.db = db;
        this.logger = logger;
        this.commonConstants = commonConstants;
        this.tableConstants = tableConstants;
    }

    async fetchMasterDataList(refKey, for_admin, tableName) {
        var prepQuery = this.db(tableName)
            .select('id', 'data_ref_key', 'value_name', 'value_code')
            .whereIn('data_ref_key', refKey);
        if (for_admin == 'true') {
            prepQuery.orderBy('id', 'desc')
        } else {
            prepQuery.andWhere('is_active', this.commonConstants.STATUS.ACTIVE)
                .orderBy('value_name', 'asc')
        }

        return prepQuery;

    }


    /** 
        function to fetch vehicle list
        @query  where condition
    */
        async getVehicleTypeList(query = {}) {
            const folderPath = this.commonConstants.VEHICLE_TYPE.FILE_UPLOAD_PATH;

            // Define the columns to be selected
            const column = [
                "id",
                "vehicle_name",
                "vehicle_description",
                "is_active",
                this.db.raw(`IF(vehicle_image != "", CONCAT('${process.env.S3_BASE_PATH}${folderPath}/', vehicle_image), vehicle_image) AS vehicle_image`)
            ];

            const res = this.db(`${this.tableConstants.C2C_VEHICLE_INFOS}`)
                .select(column)
                .where(query)
                .orderBy("created_at", "DESC");
                
            const result = await res;
            return result;
    }

}

module.exports = masterDataModel;