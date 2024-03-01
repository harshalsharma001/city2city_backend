class categoryController {

    constructor({ categoryService, responseHandler, masterApiCommonService }) {
        this.categoryService = categoryService;
        this.responseHandler = responseHandler;
        this.masterApiCommonService = masterApiCommonService;
    }

    // Category List controller
    async categoryList(req, res, next) {
        const returnData = await this.masterApiCommonService.categoriesList(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // Add category controller
    async addCategory(req, res, next) {
        const returnData = await this.categoryService.addCategory(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // Delete category controller
    async deleteCategory(req, res, next) {
        const returnData = await this.categoryService.deleteCategory(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

}

module.exports = categoryController;