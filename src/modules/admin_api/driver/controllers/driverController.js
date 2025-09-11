class driverController {
  constructor({ driverService, responseHandler, driverPaymentService }) {
    this.driverService = driverService;
    this.responseHandler = responseHandler;
    this.driverPaymentService = driverPaymentService;
  }

  //Driver List controller
  async driverList(req, res, next) {
    const returnData = await this.driverService.driverList(req);
    await this.responseHandler.handleServiceResponse(req, res, returnData);
  }

  //Driver detail controller
  async driverDetails(req, res, next) {
    const returnData = await this.driverService.driverDetails(req);
    await this.responseHandler.handleServiceResponse(req, res, returnData);
  }

  //Change driver documents status controller
  async changeDriverDocStatus(req, res, next) {
    const returnData = await this.driverService.changeDriverDocStatus(req);
    await this.responseHandler.handleServiceResponse(req, res, returnData);
  }

  //Change user status controller
  async changeUserStatus(req, res, next) {
    const returnData = await this.driverService.changeUserStatus(req);
    await this.responseHandler.handleServiceResponse(req, res, returnData);
  }

  //Change driver service status controller
  async changeDriverServiceStatus(req, res, next) {
    const returnData = await this.driverService.changeDriverServiceStatus(req);
    await this.responseHandler.handleServiceResponse(req, res, returnData);
  }

  //Change driver vehicle status controller
  async changeDriverVehicleStatus(req, res, next) {
    const returnData = await this.driverService.changeDriverVehicleStatus(req);
    await this.responseHandler.handleServiceResponse(req, res, returnData);
  }

  //Driver review list controller
  async driverReviewList(req, res, next) {
    const returnData = await this.driverService.driverReviewList(req);
    await this.responseHandler.handleServiceResponse(req, res, returnData);
  }

  /** Create job api  */
  async getDriverPendingPayments(req, res, next) {
    const returnData = await this.driverPaymentService.getDriverPendingPayments(
      req.body.job_ids
    );
    await this.responseHandler.handleServiceResponse(req, res, returnData);
  }
  /** Update driver commission api  */
  async updateDriverCommission(req, res, next) {
    const returnData = await this.driverService.updateDriverCommission(req.params,req.body);
    await this.responseHandler.handleServiceResponse(req, res, returnData);
  }
  /** Get driver commission api  */
  async getDriverCommission(req, res, next) {
    const returnData = await this.driverService.getDriverCommission(req.params,req.body);
    await this.responseHandler.handleServiceResponse(req, res, returnData);
  }

  /** Driver last location api  */
  async driverLastLocation(req, res, next) {
    const returnData = await this.driverService.driverLastLocation(req);
    await this.responseHandler.handleServiceResponse(req, res, returnData);
  }

	// save document data controller
	async saveDocument(req, res, next) {
		const returnData = await this.driverService.saveDocument(req.body, req.files, req.params);
		await this.responseHandler.handleServiceResponse(req, res, returnData);
	}
	// update profile controller
	async updateProfile(req, res, next) {
		const returnData = await this.driverService.updateProfile(req);
		await this.responseHandler.handleServiceResponse(req, res, returnData);
	}

  // save vehicle data controller
  async saveVehicleData(req, res, next) {
    const returnData = await this.driverService.saveVehicleData(req.body, req.files, req.params);
    await this.responseHandler.handleServiceResponse(req, res, returnData);
  }

  // delete vehicle data controller
  async deleteVehicle(req, res, next) {
    const returnData = await this.driverService.deleteVehicle(req.user, req.params);
    await this.responseHandler.handleServiceResponse(req, res, returnData);
  }

  // Get stripe connected account details
  async connectedAccountDetails(req, res) {
    const returnData = await this.driverService.connectedAccountDetails(req);
    await this.responseHandler.handleServiceResponse(req, res, returnData);
  }
}

module.exports = driverController;