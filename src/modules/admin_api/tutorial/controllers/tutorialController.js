class tutorialController {

    constructor({ tutorialService, responseHandler, masterApiCommonService }) {
        this.tutorialService = tutorialService;
        this.responseHandler = responseHandler;
        this.masterApiCommonService = masterApiCommonService;

    }

    // // tutorial List controller
    // async tutorialList(req, res, next) {
    //     const returnData = await this.tutorialService.tutorialList(req);
    //     await this.responseHandler.handleServiceResponse(req, res, returnData);
    // }
    
    // tutorial List controller
    async tutorialList(req, res, next) {
        const returnData = await this.masterApiCommonService.tutorialList(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // tutorial List controller
    async updateTutorial(req, res, next) {
        const returnData = await this.tutorialService.updateTutorial(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

}

module.exports = tutorialController;