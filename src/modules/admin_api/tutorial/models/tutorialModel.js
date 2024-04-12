import BaseModel from '~/models/BaseModel';

class tutorialModel extends BaseModel {
    constructor({ db, logger, commonConstants, tableConstants }) {
        super();
        this.db = db;
        this.logger = logger;
        this.commonConstants = commonConstants;
        this.tableConstants = tableConstants;
    }
}

module.exports = tutorialModel;