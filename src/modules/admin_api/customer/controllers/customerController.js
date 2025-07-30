class customerController {

    constructor({ customerService, responseHandler, adminCustomerProfileService }) {
        this.customerService = customerService;
        this.responseHandler = responseHandler;
        this.adminCustomerProfileService = adminCustomerProfileService;
    }

    //Customer List controller
    async customerList(req, res, next) {
        const returnData = await this.customerService.customerList(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    //Customer details controller
    async customerDetails(req, res, next) {
        const returnData = await this.customerService.customerDetails(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    //Create guest customer controller
    async createGuestCustomer(req, res, next) {
        const returnData = await this.customerService.createGuestCustomer(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    //Update Customer Profile controller
    async updateCustomerProfile(req, res, next) {
        const returnData = await this.adminCustomerProfileService.updateProfile(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }
}

module.exports = customerController;