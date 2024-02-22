import { StatusCodes } from "http-status-codes";
import Path from "path";

class documentService {
    constructor({
        documentModel,
        DateTimeUtil,
        logger,
        commonHelpers,
        FileUpload,
        commonConstants,
        tableConstants
    }) {
        this.documentModel = documentModel;
        this.DateTimeUtil = DateTimeUtil;
        this.logger = logger;
        this.commonHelpers = commonHelpers;
        this.commonConstants = commonConstants;
        this.FileUpload = FileUpload;
        this.tableConstants = tableConstants
    }

    /*
      Function to save driver document data
      @requestData requestFiles userData data
    */

    async saveDocument(requestData, requestFiles, userData) {
        try {

            const currentTime = this.DateTimeUtil.getCurrentTimeObjForDB(),
                userId = userData.user_id

            // Check user type
            if (userData.user_role !== this.commonConstants.USER_TYPE.DRIVER) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CUSTOMER_DOES_NOT_PERMISSION")
            }

            // Check file is empty or not 
            if (!requestFiles) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'DOCUMENT_IMAGE_REQUIRED')
            }

            // Handle file uploading
            const document_image = requestFiles?.document_file;

            //Checking image size 
            if (Math.round(document_image.size) >= this.commonConstants.DOCUMENTS.MAX_ALLOW_SIZE) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'DOCUMENT_PICTURE_SIZE_LIMIT')
            }

            /** Checking extension for vehicle image */

            const extensionName = Path.extname(document_image.name).toLowerCase(),
                allowedExtention = this.commonConstants.DOCUMENTS.ALLOW_EXTENSIONS;

            if (!allowedExtention.includes(extensionName)) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'DOCUMENT_INVALID_EXTENTION')
            }

            const allowedDocName = this.commonConstants.DOCUMENTS.ALLOW_FILES;

            // If any unexpected keys are present, return an error
            if (!allowedDocName.includes(requestData.document_type)) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'DOCUMENT_INVALID')
            }

            /** Upload document image **/
            const uploadDocumentImage = await this.FileUpload.uploadToS3(document_image, this.commonConstants.DOCUMENTS.FILE_UPLOAD_PATH);
            
            /** If document image not uploded then return error **/
            if (!uploadDocumentImage) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'FAILED_TO_UPLOAD_IMAGE');
            }

            //Prepare query
            const where = { document_type: requestData.document_type, user_id: userId }
            // Fetch document details from the database
            const driverDocument = await this.documentModel.fetchObjWithSelectedFields(where, ['id'], this.tableConstants.C2C_USER_DOCUMENTS);

            /** Data for insert  **/
            let documentDataObj = {
                'user_id': userId,
                'ducument': uploadDocumentImage,
                'document_type': requestData.document_type
            };

            /** If data is present then update */
            if (driverDocument.length > 0) {
                try {
                    //Assing updated_at and status in documentDataObj
                    documentDataObj.updated_at = currentTime;
                    documentDataObj.status = this.commonConstants.DOCUMENTS.STATUS.PENDING;

                    //Update driver document data
                    let updateResult = await this.documentModel.updateObj(documentDataObj, where, this.tableConstants.C2C_USER_DOCUMENTS);

                    if (updateResult) {
                        // return success response
                        return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')
                    }
                } catch (error) {
                    // Log any errors that occur
                    this.logger.error(error);
                    // Return the error object
                    return error;

                }
            }
            try { // Save document 

                //Assing created_at in documentDataObj
                documentDataObj.created_at = currentTime;

                // Insert documeny data
                const documentData = await this.documentModel.createObj(documentDataObj, this.tableConstants.C2C_USER_DOCUMENTS);

                if (documentData) {
                    // return success response
                    return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')
                }
            } catch (error) {
                // Log any errors that occur
                this.logger.error(error);
                // Return the error object
                return error;
            }

        } catch (error) {
            // Log any errors that occur
            this.logger.error(error);
            // Return the error object
            return error;
        }
    }

    /*
        Function to fetch driver document data
        @userData
    */
    async getDocumentList(userData) {
        try {
            // Check user type
            if (userData.user_role !== this.commonConstants.USER_TYPE.DRIVER) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CUSTOMER_DOES_NOT_PERMISSION")
            }

            // Define query conditions
            const where = {
                "user_id": userData.user_id
            }
            // Fetch driver document list based on the query conditions
            const documentData = await this.documentModel.getDocumentData(where);

            let documentList = {};
            // Encrypt vehicle id
            if (documentData) {
                documentList = documentData.map((item) => ({
                    ...item,
                    // Encrypt vehicle id using commonHelpers
                    id: this.commonHelpers.encrypt(item.id)
                }));
            }

            // return success response
            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { documentList: documentList })

        } catch (error) {
            // Log any errors that occur
            this.logger.error(error);
            // Return the error object
            return error;
        }
    }
}

module.exports = documentService; // export module 