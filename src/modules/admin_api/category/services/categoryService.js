import { StatusCodes } from "http-status-codes";

//Category service
class categoryService {

    constructor({ categoryModel, DateTimeUtil, passwordHash, logger, Email, JwtAuthSecurity, FileUpload, commonHelpers, commonConstants, folderConstants, tableConstants }) {
        this.categoryModel = categoryModel;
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

    async addCategory(req) {
        try {

            let category_id = this.commonHelpers.decrypt(req.body.category_id),
                parent_id = this.commonHelpers.decrypt(req.body.parent_id),
                category_name = req.body.category_name,
                time = req.body.time,
                currentTime = this.DateTimeUtil.getCurrentTimeObjForDB();

            //Update category
            if (category_id) {
                let categoryIdCheck = await this.categoryModel.fetchFirstObj({ 'id': category_id }, this.tableConstants.C2C_CATEGORIES);

                if (categoryIdCheck == undefined) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CATEGORY_ID_NOT_FOUND");
                };

                let updateData = {
                    'name': category_name,
                    'updated_at': currentTime
                };

                let parentIdCheck = await this.categoryModel.fetchFirstObj({ 'id': categoryIdCheck.parent_id }, this.tableConstants.C2C_CATEGORIES);

                if (parentIdCheck.parent_id != 0) {
                    if (time == '', time == undefined) {
                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "TIME_IS_REQUIRED_FOR_CATEGORY_ITEMS");
                    } else {
                        updateData.time = time;
                    }
                }

                // Checking icon 
                if (req.files && req.files.category_icon) {

                    await this.FileUpload.unlinkFile(categoryIdCheck.icon, this.commonConstants.CATEGORY.FILE_UPLOAD_PATH);

                    const uploadedIcon = await this.FileUpload.uploadToS3(req.files.category_icon, this.commonConstants.CATEGORY.ICONS.FILE_UPLOAD_PATH);

                    /** If icon updation failed*/
                    if (uploadedIcon == undefined) {
                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'FAILED_TO_UPLOAD_IMAGE');
                    }
                    updateData.icon = uploadedIcon;
                }

                await this.categoryModel.updateObj(updateData, { 'id': category_id }, this.tableConstants.C2C_CATEGORIES);

                return await this.commonHelpers.prepareResponse(StatusCodes.OK, "CATEGORY_UPDATED_SUCCESSFULLY");

            } //Add category 
            else {

                let parentIdCheck = await this.categoryModel.fetchFirstObj({ 'id': parent_id }, this.tableConstants.C2C_CATEGORIES);

                if (parentIdCheck == undefined) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CATEGORY_ID_NOT_FOUND");
                }

                let insertData = {
                    'name': category_name,
                    'parent_id': parent_id,
                    'created_at': currentTime
                };

                if (parentIdCheck.parent_id != 0) {
                    if (time == '', time == undefined) {
                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "TIME_IS_REQUIRED_FOR_CATEGORY_ITEMS");
                    } else {
                        insertData.time = time;
                    }
                }

                if (parentIdCheck.parent_id == 0) {
                    // Checking icon 
                    if (req.files && req.files.category_icon) {

                        const uploadedIcon = await this.FileUpload.uploadToS3(req.files.category_icon, this.commonConstants.CATEGORY.ICONS.FILE_UPLOAD_PATH);
                        console.log(uploadedIcon);

                        /** If icon updation failed*/
                        if (uploadedIcon == undefined) {
                            return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'FAILED_TO_UPLOAD_IMAGE');
                        }

                        insertData.icon = uploadedIcon;
                    } else {
                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'CATEGORY_ICON_REQUIRED');
                    }
                }

                await this.categoryModel.createObj(insertData, this.tableConstants.C2C_CATEGORIES);

                return await this.commonHelpers.prepareResponse(StatusCodes.OK, "CATEGORY_ADDED_SUCCESSFULLY");
            }

        } catch (error) {
            this.logger.error(error); // error case 
            return error;
        }
    }

    /*
        Function to delete category
        @request req
    */
    async deleteCategory(req) {
        try {

            // Decrypt the master_id from the request parameters
            const category_id = this.commonHelpers.decrypt(req.params.category_id),
                categoryIdCheck = await this.categoryModel.fetchFirstObj({ 'id': category_id }, this.tableConstants.C2C_CATEGORIES);

            if (categoryIdCheck == undefined) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CATEGORY_ID_NOT_FOUND");
            };

            const jobData = await this.categoryModel.fetchFirstObj({ 'category_id': category_id }, this.tableConstants.C2C_JOBS);
            if (jobData) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'CAN_NOT_DELETED_THIS_MSATER_DATA')
            }

            const jobItemsData = await this.categoryModel.fetchFirstObj({ 'category_id': category_id }, this.tableConstants.C2C_JOB_ITEMS);

            if (jobItemsData) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'CAN_NOT_DELETED_THIS_MSATER_DATA')
            }

            // Delete data from db
            const deleteCategory = await this.categoryModel.deleteObj({ 'id': category_id }, this.tableConstants.C2C_CATEGORIES);

            if (deleteCategory) {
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

}

module.exports = categoryService;