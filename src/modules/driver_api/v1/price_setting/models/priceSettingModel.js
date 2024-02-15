import BaseModel from '~/models/BaseModel';
import tableConstants from '~/constants/tableConstants';


class priceSettingModel extends BaseModel {
    
    constructor({ db, logger, commonConstants }) {
        super();
        this.db = db;
        this.logger = logger;
        this.commonConstants = commonConstants;
    }
}

module.exports = priceSettingModel;