class couponController {

    constructor({ couponService, responseHandler, masterApiCommonService }) {
        this.couponService = couponService;
        this.responseHandler = responseHandler;
        this.masterApiCommonService = masterApiCommonService;
    }

    // Coupon List controller
    async couponList(req, res, next) {
        const returnData = await this.couponService.couponList(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // Add coupon controller
    async addCoupon(req, res, next) {
        const returnData = await this.couponService.addCoupon(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // Delete coupon controller
    async deleteCoupon(req, res, next) {
        const returnData = await this.couponService.deleteCoupon(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }
    
    // Update coupon status controller
    async changeCouponStatus(req, res, next) {
        const returnData = await this.couponService.changeCouponStatus(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

}

module.exports = couponController;