import BaseModel from '~/models/BaseModel';
import tableConstants from '~/constants/tableConstants';

class paymentApiModel extends BaseModel {

    constructor({ db, logger, commonConstants, commonHelpers }) {
        super();
        this.db = db;
        this.logger = logger;
        this.commonConstants = commonConstants;
        this.commonHelpers = commonHelpers
    }

}
module.exports = paymentApiModel;