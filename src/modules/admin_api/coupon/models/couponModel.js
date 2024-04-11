import BaseModel from '~/models/BaseModel';

class couponModel extends BaseModel {
    constructor({ db, logger, commonConstants, tableConstants }) {
        super();
        this.db = db;
        this.logger = logger;
        this.commonConstants = commonConstants;
        this.tableConstants = tableConstants;
    }

    getCouponCount(tableName = this.table) {
        return this.db(tableName)
            .count({
                "count": "*"
            })
            .then((res) => {
    
                return res[0].count;
            });
    }

    fetchCouponList(tableName = this.table, limit, offset) {
        return this.db(tableName)
            .select()
            .limit(limit)
            .offset(offset)
            .orderBy('id','desc')
            .then((res) => {
                return res;
            });
    }
}


module.exports = couponModel;