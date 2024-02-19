import BaseModel from '~/models/BaseModel';
import tableConstants from '~/constants/tableConstants';


class driverServiceModel extends BaseModel {
    
    constructor({ db, logger, commonConstants }) {
        super();
        this.db = db;
        this.logger = logger;
        this.commonConstants = commonConstants;
    }

    /** 
        function to fetch compnay signature
        @query  where condition
    */
    async getServiceList(query) {
        try {
            const folderPath = this.commonConstants.CATEGORY.icons.FILE_UPLOAD_PATH;
           
            // Define the columns to be selected
            const column = [
                "ds.id",
                "c.name",
                this.db.raw(`IF(icon != "", CONCAT('${process.env.S3_BASE_PATH}${folderPath}/', icon), icon) AS icon_image`)
            ];
         
          const res = this.db(`${tableConstants.C2C_DRIVER_SERVICES} as ds`)
            .select(column)
            .innerJoin(`${tableConstants.C2C_CATEGORIES} as c`, "c.id", "ds.category_id" )
            .where(query)
    
          const result = await res;
            return result;
         
        } catch (error) {
          return error;
        }
  
      }
}

module.exports = driverServiceModel;