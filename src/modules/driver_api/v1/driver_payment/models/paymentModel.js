import BaseModel from '~/models/BaseModel';

class PaymentModel extends BaseModel {
    constructor({ db, logger, tableConstants }) {
            super();
            this.db = db;
            this.logger = logger;
            this.tableConstants = tableConstants;
        }

 
}

module.exports = PaymentModel;