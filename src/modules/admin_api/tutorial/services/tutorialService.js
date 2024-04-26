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
            const tutorial_id = await this.commonHelpers.decrypt(req.body.tutorial_id),
                type = req.body.type,
                vid_id = req.body.vid_id;

                if (type == 3) {
                    const oldData = await this.tutorialModel.fetchVideo({ 'id': tutorial_id }, `'{"id":${vid_id}}'`, this.tableConstants.C2C_TUTORIAL);
                    let vidData = JSON.parse(oldData.videos);
    
                    // return false;
                    if (vidData.length < this.commonConstants.MINIMUM_VIDEO_LIMIT) {
                        // set response
                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "MINIMUM_VIDEO_REQUIRED");
                    }
    
                    const objToUpdate = vidData.find(obj => obj.id == vid_id);
                    vidData = vidData.filter(obj => obj.id != vid_id)
                    //     arr = vidData.filter(obj => obj.id == vid_id);
    
                    // if (arr != -1) {
                    //     vidData.splice(arr, 1);
                    // }
    
                    // return false;
                    if (objToUpdate) {
                        let oldVidName = objToUpdate.name;
    
                        let deleteVideo = `${process.env.S3_BASE_PATH}${this.commonConstants.TUTORIAL_PATH}/${oldVidName}`;
    console.log("deleteVideo", deleteVideo);
                        await this.FileUpload.deleteFile(deleteVideo);
    
                        await this.tutorialModel.updateObj({ 'videos': JSON.stringify(vidData), 'updated_at': this.DateTimeUtil.getCurrentTimeObjForDB() }, { 'id': tutorial_id }, this.tableConstants.C2C_TUTORIAL);
    
                        return await this.commonHelpers.prepareResponse(StatusCodes.OK, "SUCCESS");
                    }
                }

                const category_id = await this.commonHelpers.decrypt(req.body.category_id),
                description = req.body.description,
                tutorialData = {
                    'category_id': category_id,
                    'description': description,
                    'videos': []
                },
                isValidCategory = await this.tutorialModel.fetchObjWithSingleRecord({ 'id': category_id, 'is_active': this.commonConstants.STATUS.ACTIVE }, ['id'], this.tableConstants.C2C_CATEGORIES);

            if (!isValidCategory) {
                // set response
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CATEGORY_ID_NOT_FOUND");
            }

            if (type == 1) {
                const isExists = await this.tutorialModel.fetchFirstObj({'category_id':category_id}, this.tableConstants.C2C_TUTORIAL)
                if (isExists) {
                    // set response
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CATEGORY_TUTORIAl_EXISTS");
                }
                if (!req.files) {
                    // set response
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "MINIMUM_VIDEO_REQUIRED");
                }
            }

            if (type == 2) {
                const validTutorial = await this.tutorialModel.fetchObjWithSingleRecord({ 'id': tutorial_id }, ['id'], this.tableConstants.C2C_TUTORIAL);

                if (!validTutorial) {
                    // set response
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "TUTORIAL_ID_NOT_FOUND");
                }
            }

            

            if (req.files) {

                let videos = req.files.videos;

                if (Array.isArray(videos) == false) {
                    videos = [videos];
                }

                if (videos.length > this.commonConstants.MAX_VIDEO_LIMIT) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "MAX_VIDEO_LIMIT_EXCEED");
                }

                for (let index = 0; index < videos.length; index++) {
                    const element = videos[index];

                    if (Math.round(element.size) >= this.commonConstants.VIDEO_SIZE) {
                        // set response
                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "VIDEO_SIZE_EXCEED");
                    }

                    //Checking extention of videos
                    const extensionName = Path.extname(element.name).toLowerCase(),
                        allowedExtention = this.commonConstants.VIDEO_EXTENTIONS;
                    if (!allowedExtention.includes(extensionName)) {
                        // set response
                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "EXTENSION_NOT_ALLOWED");
                    }
                }

                if (type == 2) {
                    const oldData = await this.tutorialModel.fetchVideo({ 'id': tutorial_id }, `'{"id":${vid_id}}'`, this.tableConstants.C2C_TUTORIAL);
                    
                    if (!oldData && tutorial_id) {
                        const fetchVideo = await this.tutorialModel.fetchFirstObj({ 'id': tutorial_id }, this.tableConstants.C2C_TUTORIAL);
                        let vidData = JSON.parse(fetchVideo.videos);
                        if (!req.files && (!vid_id || vid_id == '')) {
                            // set response
                            return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "MINIMUM_VIDEO_REQUIRED");
                        }

                        if (vidData.length + videos.length > this.commonConstants.MAX_VIDEO_LIMIT) {
                            return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "MAX_VIDEO_LIMIT_EXCEED");
                        }

                        const lastId = vidData[vidData.length - 1].id
                        // console.log("fetchVideo.videos", vidData.length);
                        // return false;
                        for (let index = 0; index < videos.length; index++) {
                            const element = videos[index];

                            const uploadedTutorial = await this.FileUpload.uploadToS3(element, this.commonConstants.TUTORIAL_PATH);

                            let videoData = { 'id': 1 + parseInt(lastId) + ((videos.length > 1) ? index : 0), 'name': uploadedTutorial };
                            vidData.push(videoData);
                        }

                        await this.tutorialModel.updateObj({ 'videos': JSON.stringify(vidData), 'updated_at': this.DateTimeUtil.getCurrentTimeObjForDB(), 'description': description && description != '' ? description : oldData.description }, { 'id': tutorial_id }, this.tableConstants.C2C_TUTORIAL);

                        return await this.commonHelpers.prepareResponse(StatusCodes.OK, "SUCCESS");
                    }

                    let vidData = JSON.parse(oldData.videos);
                    const objToUpdate = vidData.find(obj => obj.id == vid_id);

                    if (objToUpdate) {

                        let oldVidName = objToUpdate.name;
console.log("oldVidName", oldVidName);
                        objToUpdate.name = await this.FileUpload.uploadToS3(videos[0], this.commonConstants.TUTORIAL_PATH);
console.log("objToUpdate.name", objToUpdate.name);
                        let deleteVideo = `${process.env.S3_BASE_PATH}${this.commonConstants.TUTORIAL_PATH}/${oldVidName}`;
                        console.log("deleteVideo", deleteVideo);

                        await this.FileUpload.deleteFile(deleteVideo);

                        await this.tutorialModel.updateObj({ 'videos': JSON.stringify(vidData), 'updated_at': this.DateTimeUtil.getCurrentTimeObjForDB(), 'description': description && description != '' ? description : oldData.description }, { 'id': tutorial_id }, this.tableConstants.C2C_TUTORIAL);

                        return await this.commonHelpers.prepareResponse(StatusCodes.OK, "SUCCESS");
                    }


                }


                /**********************************************************/
                for (let index = 0; index < videos.length; index++) {
                    const element = videos[index];

                    const uploadedTutorial = await this.FileUpload.uploadToS3(element, this.commonConstants.TUTORIAL_PATH);

                    let videoData = { 'id': 1 + index, 'name': uploadedTutorial };
                    tutorialData.videos.push(videoData);
                }

                tutorialData.videos = JSON.stringify(tutorialData.videos)
                const createData = await this.tutorialModel.createObj(tutorialData, this.tableConstants.C2C_TUTORIAL);

                if (createData) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.OK, "SUCCESS");
                }

            } else {
                delete tutorialData.videos;
                if (type == 2) {
                    tutorialData.updated_at = this.DateTimeUtil.getCurrentTimeObjForDB();
                    const update = await this.tutorialModel.updateObj(tutorialData, { 'id': tutorial_id }, this.tableConstants.C2C_TUTORIAL)

                    if (update) {
                        return await this.commonHelpers.prepareResponse(StatusCodes.OK, "SUCCESS");
                    }
                }
            }

        } catch (error) {
            this.logger.error(error); // error case 
            return error;
        }
    }

    // async tutorialList(req) {
    //     try {

    //         let category_type = req.query.category_type.trim().replace(", ", ",").split(','),
    //             tutorialList = [];

    //         if (category_type && category_type != '') {

    //             if (category_type.length > 0) {
    //                 for (let index = 0; index < category_type.length; index++) {
    //                     const element = category_type[index];

    //                     var tutorial = await this.tutorialModel.fetchtutorialList(element, this.tableConstants.C2C_TUTORIAL);
    //                     if (tutorial != null) {

    //                         tutorialList.push(tutorial)
    //                     }
    //                 }
    //             }
    //         } else {
    //             tutorialList = await this.tutorialModel.fetchtutorialList('', this.tableConstants.C2C_TUTORIAL);
    //         }


    //         tutorialList.forEach(element => {
    //             element.id = this.commonHelpers.encrypt(element.id)
    //             element.category_id = this.commonHelpers.encrypt(element.category_id)
    //             element.videos = JSON.parse(element.videos);
    //         });


    //         return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { tutorialList })

    //     } catch (error) {
    //         this.logger.error(error); // error case 
    //         return error;
    //     }
    // }

}

module.exports = tutorialService;