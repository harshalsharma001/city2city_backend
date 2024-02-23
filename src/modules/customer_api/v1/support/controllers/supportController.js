class supportController {
    constructor ({ supportService, responseHandler}) {
        this.supportService = supportService;
        this.responseHandler = responseHandler;
    }

    //Save support info controller
    async saveSupportData( req, res, next ) {
        const returnData = await this.supportService.saveSupportData(req.body, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData)
    }

}

module.exports = supportController;