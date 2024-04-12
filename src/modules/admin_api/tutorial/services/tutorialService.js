import Path from "path";
import { StatusCodes } from "http-status-codes";

//tutorial service
class tutorialService {

    constructor({ tutorialModel, DateTimeUtil, passwordHash, logger, Email, JwtAuthSecurity, FileUpload, commonHelpers, commonConstants, folderConstants, tableConstants }) {
        this.tutorialModel = tutorialModel;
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

    async updateTutorial(req) {
        try {
            const category_id = await this.commonHelpers.decrypt(req.body.category_id),
                description = req.body.description,
                tutorialData = {
                    'category_id': category_id,
                    'description': description
                },
                isValidCategory = await this.tutorialModel.fetchObjWithSingleRecord({ 'id': category_id }, ['id'], this.tableConstants.C2C_CATEGORIES);

            if (!isValidCategory) {
                // set response
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CATEGORY_ID_NOT_FOUND");
            }

            if (req.files) {

                const videos = req.files.videos;

                if (Array.isArray(videos) == false) {
                    videos = [videos];
                }

                for (let index = 0; index < videos.length; index++) {
                    const element = videos[index];


                    if (Math.round(videos.size) >= this.commonConstants.VIDEO_SIZE) {
                        // set response
                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "VIDEO_SIZE_EXCEED");
                    }


                    //Checking extention of videos
                    const extensionName = Path.extname(videos.name).toLowerCase(),
                        allowedExtention = this.commonConstants.VIDEO_EXTENTIONS;
console.log("extensionName", extensionName);
                    if (!allowedExtention.includes(extensionName)) {
                        // set response
                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "EXTENSION_NOT_ALLOWED");
                    }
                }

                const oldData = await this.tutorialModel.fetchObjWithSingleRecord({ 'id': id }, ['videos'], this.tableConstants.C2C_TUTORIAL);

                // Here we unlink previous image
                if (oldData.videos != null) {
                    let unlinkFileDirectory = 'uploads/' + `${this.folderConstants.TUTORIAL_VIDEO}`,
                        deleteVideo = `${unlinkFileDirectory}/${oldData.videos}`;

                    await s3LibObj.deleteFile(deleteVideo);
                    // await fileUploadObj.unlinkFile(oldData.profile_img, folderConstants.PROFILE_IMAGE);
                }

                /**********************************************************/
                for (let index = 0; index < videos.length; index++) {
                    const element = videos[index];

                    const uploadedTutorial = await this.FileUpload.uploadToS3(videos, this.commonConstants.TUTORIAL_PATH);

                    let videoData = [{ 'id': 1 + index, 'name': element.name }];
                    tutorialData.video = videoData;
                    createData = await this.tutorialModel.createObj(tutorialData, this.tableConstants.C2C_TUTORIAL);
                    if (updateCoupon) {
                        return await this.commonHelpers.prepareResponse(StatusCodes.OK, "SUCCESS");
                    }
                }

            }
            // return false;
            
                

           

        } catch (error) {
            this.logger.error(error); // error case 
            return error;
        }
    }

    async tutorialList(req) {
        try {

            let page_no = req.query.page_no;
            if (page_no <= 0 || page_no == undefined) {
                page_no = 1;
            }

            let limit = 10,
                offset = (page_no - 1) * limit,
                search = req.query.search;

            let totalData = offset + limit,
                loadMore = false;

            const [tutorialList, tutorialCount] = await Promise.all([
                this.tutorialModel.fetchtutorialList(search, limit, offset, this.tableConstants.C2C_B2B_ENQUIRES),
                this.tutorialModel.fetchtutorialList(search, limit, offset, this.tableConstants.C2C_B2B_ENQUIRES, 1)
            ]);

            tutorialList.forEach(element => {
                element.id = this.commonHelpers.encrypt(element.id)
            });

            if (totalData <= tutorialCount) {
                loadMore = true;
            }

            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { tutorialList, loadMore, tutorialCount })

        } catch (error) {
            this.logger.error(error); // error case 
            return error;
        }
    }

}

module.exports = tutorialService;