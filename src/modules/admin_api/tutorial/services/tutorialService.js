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
                type = req.body.type;
                let vid_id = req.body.vid_id;
            
            if (type == "delete") {
                const oldData = await this.tutorialModel.fetchVideo({ 'id': tutorial_id }, `'{"id":${vid_id}}'`, this.tableConstants.C2C_TUTORIAL);
                let vidData = JSON.parse(oldData.videos);
                console.log("oldData values check", oldData);
                // return false;
                if (vidData.length < this.commonConstants.MINIMUM_VIDEO_LIMIT) {
                    console.log("are we in");
                    // set response
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "MINIMUM_VIDEO_REQUIRED");
                }

                const objToUpdate = vidData.find(obj => obj.id == vid_id);
                vidData = vidData.filter(obj => obj.id != vid_id)
                console.log("objToUpdate", objToUpdate);
                console.log("vidData", vidData);
                // return false;
                if (objToUpdate) {
                    let oldVidName = objToUpdate.name;
                    console.log("objToUpdate", objToUpdate);
                    let deleteVideo = `${this.commonConstants.UPLOAD_PATH}${this.commonConstants.TUTORIAL_PATH}/${oldVidName}`;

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
                };


            if (type == "add") {
                const isExists = await this.tutorialModel.fetchFirstObj({ 'category_id': category_id }, this.tableConstants.C2C_TUTORIAL)
                if (isExists) {
                    // set response
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CATEGORY_TUTORIAl_EXISTS");
                }
                if (!req.files) {
                    // set response
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "MINIMUM_VIDEO_REQUIRED");
                }
            }

            if (type == "update") {
                const validTutorial = await this.tutorialModel.fetchObjWithSingleRecord({ 'id': tutorial_id }, ['id'], this.tableConstants.C2C_TUTORIAL);

                if (!validTutorial) {
                    // set response
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "TUTORIAL_ID_NOT_FOUND");
                }

                if (!req.files && !description) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "ONE_FIELD_REQUIRED");
                }
            }

            const isValidCategory = await this.tutorialModel.fetchObjWithSingleRecord({ 'id': category_id, 'is_active': this.commonConstants.STATUS.ACTIVE }, ['id'], this.tableConstants.C2C_CATEGORIES);

            if (!isValidCategory && req.body.type != "update") {
                // set response
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CATEGORY_ID_NOT_FOUND");
            }


            if (req.files) {

                let videos = req.files.videos;

                if (Array.isArray(videos) == false) {
                    videos = [videos];
                }

                // Checking max video limit
                if (videos.length > this.commonConstants.MAX_VIDEO_LIMIT) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "MAX_VIDEO_LIMIT_EXCEED");
                }

                // Checking video size & extension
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

                if (type == "update") {

                    delete tutorialData.category_id;
                    delete tutorialData.description;

                    if (!vid_id) {
                        vid_id = null;
                    }
                    const oldData = await this.tutorialModel.fetchVideo({ 'id': tutorial_id }, `'{"id":${vid_id}}'`, this.tableConstants.C2C_TUTORIAL);
console.log("oldData while update", oldData);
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

                        for (let index = 0; index < videos.length; index++) {
                            const element = videos[index];

                            const uploadedTutorial = await this.FileUpload.uploadToS3(element, this.commonConstants.TUTORIAL_PATH);

                            let videoData = { 'id': 1 + parseInt(lastId) + ((videos.length > 1) ? index : 0), 'name': uploadedTutorial };
                            vidData.push(videoData);
                        }

                        await this.tutorialModel.updateObj({
                            'videos': JSON.stringify(vidData), 'updated_at': this.DateTimeUtil.getCurrentTimeObjForDB()
                            // , 'description': description && description != '' ? description : oldData.description 
                        }, { 'id': tutorial_id }, this.tableConstants.C2C_TUTORIAL);

                        return await this.commonHelpers.prepareResponse(StatusCodes.OK, "SUCCESS");
                    }

                    let vidData = JSON.parse(oldData.videos);
                    const objToUpdate = vidData.find(obj => obj.id == vid_id);

                    if (objToUpdate) {

                        let oldVidName = objToUpdate.name;

                        objToUpdate.name = await this.FileUpload.uploadToS3(videos[0], this.commonConstants.TUTORIAL_PATH);

                        let deleteVideo = `${this.commonConstants.UPLOAD_PATH}${this.commonConstants.TUTORIAL_PATH}/${oldVidName}`;

                        await this.FileUpload.deleteFile(deleteVideo);

                        await this.tutorialModel.updateObj({ 'videos': JSON.stringify(vidData), 'updated_at': this.DateTimeUtil.getCurrentTimeObjForDB(), 'description': description && description != '' ? description : oldData.description }, { 'id': tutorial_id }, this.tableConstants.C2C_TUTORIAL);

                        return await this.commonHelpers.prepareResponse(StatusCodes.OK, "SUCCESS");
                    }


                }


                // Uploading videos to s3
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
                if (type == "update") {

                    delete tutorialData.category_id;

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
}

module.exports = tutorialService;