class AdminCustomerController {
    constructor({ customerProfileService }) {
        this.customerProfileService = customerProfileService;
    }

    //Update Customer Profile controller
    async updateCustomerProfile(req, res, next) {
        // console.log(req,"req")
        console.log(res,"res")
        const returnData = await this.customerService.updateProfileById(req.body);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }
}

module.exports = AdminCustomerController;
