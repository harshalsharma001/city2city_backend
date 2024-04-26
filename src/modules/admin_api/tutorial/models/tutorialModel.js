import BaseModel from '~/models/BaseModel';

class tutorialModel extends BaseModel {
    constructor({ db, logger, commonConstants, tableConstants }) {
        super();
        this.db = db;
        this.logger = logger;
        this.commonConstants = commonConstants;
        this.tableConstants = tableConstants;
    }

    // fetchtutorialList(where, tableName = this.table, orderBy = 'desc') {

    //     let result = this.db(tableName)
    //         .select()
    //         .orderBy(`${tableName}.id`, orderBy)
    //         .leftJoin(`${this.tableConstants.C2C_CATEGORIES} as category`, `${tableName}.category_id`, `category.id`)
    //         .where('is_active', this.commonConstants.STATUS.ACTIVE)
    //     if (where && where != '') {
    //         result.where('name', where)
    //             .first()
    //     }

    //     // console.log("result", result.toString());
    //     return result.then((res) => {
    //         return res;
    //     })
    // }

    fetchVideo(where, jsonSearch, tableName = this.table) {

        let result = this.db(tableName)
            .select()
            .whereRaw(`JSON_CONTAINS(videos, ${jsonSearch}, '$')`)
            .andWhere(where)
            .first()
        console.log("result", result.toString());
        return result.then((res) => {
            return res;
        })
    }


}

module.exports = tutorialModel;