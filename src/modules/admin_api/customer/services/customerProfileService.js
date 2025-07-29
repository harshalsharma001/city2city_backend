class CustomerProfileService {
    constructor({ customerProfileModel }) {
        this.customerProfileModel = customerProfileModel;
    }

    async updateProfileById(req, res, next) {
        const { customerId } = req.params;
        const updateData = req.body;
        console.log(updateData, "updateData", customerId, "customerId")

        try {
            const result = await this.customerProfileService.updateProfileById(customerId, updateData);
            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')

        } catch (error) {

            next(error);
        }
    }

    // Add other service methods here
}

module.exports = CustomerProfileService;
