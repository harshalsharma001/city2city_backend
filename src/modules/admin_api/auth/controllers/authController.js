class authController {
  constructor({ authService, responseHandler, phoneVerifyService }) {
    this.authService = authService;
    this.responseHandler = responseHandler;
    this.phoneVerifyService = phoneVerifyService;
  }

  /**  Login controller */
  async adminLogin(req, res, next) {
    const returnData = await this.authService.adminLogin(req.body, req.headers);
    await this.responseHandler.handleServiceResponse(req, res, returnData);
  }

  /** Forgot password controller */
  async forgotPassword(req, res, next) {
    const returnData = await this.authService.forgotPassword(req.body);
    await this.responseHandler.handleServiceResponse(req, res, returnData);
  }

  /** Reset password controller */
  async resetPassword(req, res, next) {
    const returnData = await this.authService.resetPassword(req.body);
    await this.responseHandler.handleServiceResponse(req, res, returnData);
  }

  /** phone verification controller */
  async phoneVerify(req, res, next) {
    const returnData = await this.phoneVerifyService.phoneVerify(req.body);
    await this.responseHandler.handleServiceResponse(req, res, returnData);
  }
}

module.exports = authController;