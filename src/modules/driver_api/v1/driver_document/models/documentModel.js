import BaseModel from '~/models/BaseModel';
import tableConstants from '~/constants/tableConstants';


class documentModel extends BaseModel {
    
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


}

module.exports = documentModel;