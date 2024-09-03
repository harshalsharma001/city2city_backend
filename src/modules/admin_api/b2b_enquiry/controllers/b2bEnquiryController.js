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

    // Delete B2bEnquiry controller
    async deleteB2bEnquiry(req, res, next) {
        const returnData = await this.b2bEnquiryService.deleteB2bEnquiry(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // Reply B2bEnquiry controller
    async replyEnquiry(req, res, next) {
        const returnData = await this.b2bEnquiryService.replyEnquiry(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

}

module.exports = b2bEnquiryController;