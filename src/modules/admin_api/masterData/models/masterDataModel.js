import BaseModel from '~/models/BaseModel';

class masterDataModel extends BaseModel {
    constructor({ db, logger, commonConstants }) {
        super();
        this.db = db;
        this.logger = logger;
        this.commonConstants = commonConstants;
    }

    async fetchMasterDataList(refKey, for_admin, tableName) {
        var prepQuery = this.db(tableName)
            .select('id', 'data_ref_key', 'value_name', 'value_code')
            .whereIn('data_ref_key', refKey);
        if (for_admin == 'true') {
            prepQuery.orderBy('id', 'desc')
        } else {
            prepQuery.andWhere('is_active', this.commonConstants.STATUS.ACTIVE)
                .orderBy('value_name', 'asc')
        }

        return prepQuery;

    }

}

module.exports = masterDataModel;