import Path from "path";
import { StatusCodes } from "http-status-codes";

//tutorial service
class tutorialService {
  constructor({
    tutorialModel,
    DateTimeUtil,
    passwordHash,
    logger,
    Email,
    JwtAuthSecurity,
    FileUpload,
    commonHelpers,
    commonConstants,
    folderConstants,
    tableConstants,
  }) {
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
      const tutorial_id = req.body.tutorial_id
        ? await this.commonHelpers.decrypt(req.body.tutorial_id)
        : null;
      const type = req.body.type; // add | update | delete
      let vid_id = req.body.vid_id;

      // DELETE video
      if (type === "delete") {
        const oldData = await this.tutorialModel.fetchVideo(
          { id: tutorial_id },
          `'{"id":${vid_id}}'`,
          this.tableConstants.C2C_TUTORIAL
        );

        if (!oldData) {
          return await this.commonHelpers.prepareResponse(
            StatusCodes.BAD_REQUEST,
            "TUTORIAL_NOT_FOUND"
          );
        }

        let vidData = JSON.parse(oldData.videos || "[]");
        const objToDelete = vidData.find((obj) => obj.id == vid_id);

        if (!objToDelete) {
          return await this.commonHelpers.prepareResponse(
            StatusCodes.BAD_REQUEST,
            "VIDEO_NOT_FOUND"
          );
        }

        // Remove from array
        vidData = vidData.filter((obj) => obj.id != vid_id);

        // Delete file from storage
        const deletePath = `${this.commonConstants.UPLOAD_PATH}${this.commonConstants.TUTORIAL_PATH}/${objToDelete.url}`;
        await this.FileUpload.deleteFile(deletePath);

        await this.tutorialModel.updateObj(
          {
            videos: JSON.stringify(vidData),
            updated_at: this.DateTimeUtil.getCurrentTimeObjForDB(),
          },
          { id: tutorial_id },
          this.tableConstants.C2C_TUTORIAL
        );

        return await this.commonHelpers.prepareResponse(
          StatusCodes.OK,
          "SUCCESS"
        );
      }

      const category_id = await this.commonHelpers.decrypt(
        req.body.category_id
      );

      // ADD new tutorial with videos
      if (type === "add") {
        if (!req.files?.videos) {
          return await this.commonHelpers.prepareResponse(
            StatusCodes.BAD_REQUEST,
            "MINIMUM_VIDEO_REQUIRED"
          );
        }

        let videos = req.files.videos;
        if (!Array.isArray(videos)) videos = [videos];

        // Check if tutorial for category already exists
        const existingTutorial = await this.tutorialModel.fetchFirstObj(
          { category_id },
          this.tableConstants.C2C_TUTORIAL
        );

        let tutorialVideos = [];

        if (existingTutorial) {
          // Parse existing videos

          tutorialVideos = JSON.parse(existingTutorial.videos || "[]");
        }

        const lastId = tutorialVideos.length
          ? tutorialVideos[tutorialVideos.length - 1].id
          : 0;
        for (let i = 0; i < videos.length; i++) {
          const element = videos[i];

          // Size + extension check
          if (Math.round(element.size) >= this.commonConstants.VIDEO_SIZE) {
            return await this.commonHelpers.prepareResponse(
              StatusCodes.BAD_REQUEST,
              "VIDEO_SIZE_EXCEED"
            );
          }
          const extensionName = Path.extname(element.name).toLowerCase();
          if (!this.commonConstants.VIDEO_EXTENTIONS.includes(extensionName)) {
            return await this.commonHelpers.prepareResponse(
              StatusCodes.BAD_REQUEST,
              "EXTENSION_NOT_ALLOWED"
            );
          }

          // Upload
          const uploadedTutorial = await this.FileUpload.uploadToS3(
            element,
            this.commonConstants.TUTORIAL_PATH
          );

          tutorialVideos.push({
            id: lastId + i + 1,
            description: req.body.description || "",
            name: uploadedTutorial, // store actual file name here
          });
        }

        if (existingTutorial) {
          // Update existing
          await this.tutorialModel.updateObj(
            {
              videos: JSON.stringify(tutorialVideos),
              updated_at: this.DateTimeUtil.getCurrentTimeObjForDB(),
            },
            { id: existingTutorial.id, category_id: category_id },
            this.tableConstants.C2C_TUTORIAL
          );
        } else {
          //  Create new
          await this.tutorialModel.createObj(
            {
              category_id,
              videos: JSON.stringify(tutorialVideos),
            },
            this.tableConstants.C2C_TUTORIAL
          );
        }

        return await this.commonHelpers.prepareResponse(
          StatusCodes.OK,
          "SUCCESS"
        );
      }

      // UPDATE existing video or description
      if (type === "update") {
        const validTutorial = await this.tutorialModel.fetchObjWithSingleRecord(
          { id: tutorial_id },
          ["id", "videos"],
          this.tableConstants.C2C_TUTORIAL
        );

        if (!validTutorial) {
          return await this.commonHelpers.prepareResponse(
            StatusCodes.BAD_REQUEST,
            "TUTORIAL_ID_NOT_FOUND"
          );
        }

        let vidData = JSON.parse(validTutorial.videos || "[]");
        const objToUpdate = vidData.find((obj) => obj.id == vid_id);

        if (!objToUpdate) {
          return await this.commonHelpers.prepareResponse(
            StatusCodes.BAD_REQUEST,
            "VIDEO_NOT_FOUND"
          );
        }

        // If new file uploaded
        if (req.files?.videos) {
          const newFile = req.files.videos;

          // validate
          if (Math.round(newFile.size) >= this.commonConstants.VIDEO_SIZE) {
            return await this.commonHelpers.prepareResponse(
              StatusCodes.BAD_REQUEST,
              "VIDEO_SIZE_EXCEED"
            );
          }
          const extensionName = Path.extname(newFile.name).toLowerCase();
          if (!this.commonConstants.VIDEO_EXTENTIONS.includes(extensionName)) {
            return await this.commonHelpers.prepareResponse(
              StatusCodes.BAD_REQUEST,
              "EXTENSION_NOT_ALLOWED"
            );
          }

          const uploadedTutorial = await this.FileUpload.uploadToS3(
            newFile,
            this.commonConstants.TUTORIAL_PATH
          );

          // delete old file
          const oldPath = `${this.commonConstants.UPLOAD_PATH}${this.commonConstants.TUTORIAL_PATH}/${objToUpdate.name}`;
          await this.FileUpload.deleteFile(oldPath);

          objToUpdate.name = uploadedTutorial;
        }

        // Update description
        if (req.body.description !== undefined) {
          objToUpdate.description = req.body.description;
        }

        await this.tutorialModel.updateObj(
          {
            videos: JSON.stringify(vidData),
            updated_at: this.DateTimeUtil.getCurrentTimeObjForDB(),
          },
          { id: tutorial_id },
          this.tableConstants.C2C_TUTORIAL
        );

        return await this.commonHelpers.prepareResponse(
          StatusCodes.OK,
          "SUCCESS"
        );
      }

      // fallback
      return await this.commonHelpers.prepareResponse(
        StatusCodes.BAD_REQUEST,
        "INVALID_TYPE"
      );
    } catch (error) {
      this.logger.error(error);
      return error;
    }
  }
}

module.exports = tutorialService;
