import BaseModel from '~/models/BaseModel';

class masterApiModel extends BaseModel {
    
    constructor({ db, logger, commonConstants }) {
        super();
        this.db = db;
        this.logger = logger;
        this.commonConstants = commonConstants;
    }

 

}

module.exports = masterApiModel;