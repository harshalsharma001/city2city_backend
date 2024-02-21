class vehicleController {

    constructor({documentService, responseHandler}) {
        this.documentService = documentService;
        this.responseHandler = responseHandler;
    }

    // save document data controller
    async saveDocument(req, res, next) {
        const returnData = await this.documentService.saveDocument(req.body, req.files, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // get document data controller
    async getDocumentList(req, res, next) {
        const returnData = await this.documentService.getDocumentList(req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }
}

module.exports = vehicleController;