class b2bEnquiryController {

    constructor({ b2bEnquiryService, responseHandler }) {
        this.b2bEnquiryService = b2bEnquiryService;
        this.responseHandler = responseHandler;
    }

    // B2bEnquiry List controller
    async b2bEnquiryList(req, res, next) {
        const returnData = await this.b2bEnquiryService.b2bEnquiryList(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

}

module.exports = b2bEnquiryController;